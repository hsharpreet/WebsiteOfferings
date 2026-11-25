-- 0008_ai_concurrency.sql
-- WEB-062: cap each Custom AI Receptionist business at 5 simultaneous calls.
-- RLS on, NO policies: only server routes with the service-role key can read or write
-- (listed in docs/04-data-model.md). Additive. Does not change existing rows.
--
-- The branches in claim_ai_inbound must match decide() in lib/ai-concurrency/logic.ts.
-- A missed call_ended stops counting after 3 hours (Retell's longest call is 2 hours).

create table if not exists ai_lines (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid references tenants(id) on delete set null,
  business_name text not null,
  retell_phone_e164 text not null unique check (retell_phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  retell_agent_id text,
  shop_phone_e164 text check (shop_phone_e164 is null or shop_phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  max_concurrent integer not null default 5 check (max_concurrent between 1 and 50),
  created_at timestamptz not null default now()
);

create unique index if not exists ai_lines_agent_idx
  on ai_lines (retell_agent_id)
  where retell_agent_id is not null;

-- One row per Retell call_id. action 'accept' is an AI call and counts toward the cap.
-- 'forward' and 'hold' are overflow and do not count.
create table if not exists ai_live_calls (
  call_id text primary key,
  line_id uuid not null references ai_lines(id) on delete cascade,
  action text not null check (action in ('accept', 'forward', 'hold')),
  forward_to text,
  from_number text not null default '',
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index if not exists ai_live_calls_open_idx
  on ai_live_calls (line_id)
  where ended_at is null and action = 'accept';

alter table ai_lines enable row level security;
alter table ai_live_calls enable row level security;

-- Claim a slot for one inbound or outbound call. Same call_id returns the first decision.
-- p_retell_number is the business's Retell number (inbound to_number, outbound from_number).
create or replace function public.claim_ai_inbound(
  p_retell_number text,
  p_call_id text,
  p_from_number text default '',
  p_agent_id text default null
) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  line ai_lines%rowtype;
  existing ai_live_calls%rowtype;
  v_number text;
  v_agent text;
  v_live integer;
  v_action text;
  v_forward text;
begin
  if p_call_id is null or length(trim(p_call_id)) = 0 then
    return jsonb_build_object(
      'action', 'passthrough',
      'forward_to', null,
      'idempotent', false,
      'line_id', null,
      'live_accepts', 0,
      'max_concurrent', 0,
      'retell_phone', null,
      'shop_phone', null,
      'at_cap', false
    );
  end if;

  select * into existing from ai_live_calls where call_id = p_call_id;
  if found then
    select * into line from ai_lines where id = existing.line_id;
    select count(*)::int into v_live
      from ai_live_calls
      where line_id = line.id
        and action = 'accept'
        and ended_at is null
        and started_at > now() - interval '3 hours';
    return jsonb_build_object(
      'action', existing.action,
      'forward_to', existing.forward_to,
      'idempotent', true,
      'line_id', line.id,
      'live_accepts', v_live,
      'max_concurrent', line.max_concurrent,
      'retell_phone', line.retell_phone_e164,
      'shop_phone', line.shop_phone_e164,
      'at_cap', v_live >= line.max_concurrent
    );
  end if;

  v_number := '+' || regexp_replace(coalesce(p_retell_number, ''), '[^0-9]', '', 'g');
  v_agent := nullif(trim(coalesce(p_agent_id, '')), '');

  select * into line from ai_lines where retell_phone_e164 = v_number for update;
  if not found and v_agent is not null then
    select * into line from ai_lines where retell_agent_id = v_agent for update;
  end if;

  if not found then
    return jsonb_build_object(
      'action', 'passthrough',
      'forward_to', null,
      'idempotent', false,
      'line_id', null,
      'live_accepts', 0,
      'max_concurrent', 0,
      'retell_phone', null,
      'shop_phone', null,
      'at_cap', false
    );
  end if;

  -- A retry may have inserted while we waited for the line lock.
  select * into existing from ai_live_calls where call_id = p_call_id;
  if found then
    select count(*)::int into v_live
      from ai_live_calls
      where line_id = line.id
        and action = 'accept'
        and ended_at is null
        and started_at > now() - interval '3 hours';
    return jsonb_build_object(
      'action', existing.action,
      'forward_to', existing.forward_to,
      'idempotent', true,
      'line_id', line.id,
      'live_accepts', v_live,
      'max_concurrent', line.max_concurrent,
      'retell_phone', line.retell_phone_e164,
      'shop_phone', line.shop_phone_e164,
      'at_cap', v_live >= line.max_concurrent
    );
  end if;

  select count(*)::int into v_live
    from ai_live_calls
    where line_id = line.id
      and action = 'accept'
      and ended_at is null
      and started_at > now() - interval '3 hours';

  if v_live < line.max_concurrent then
    v_action := 'accept';
    v_forward := null;
    v_live := v_live + 1;
  elsif line.shop_phone_e164 is not null and line.shop_phone_e164 <> '' then
    v_action := 'forward';
    v_forward := line.shop_phone_e164;
  else
    v_action := 'hold';
    v_forward := null;
  end if;

  begin
    insert into ai_live_calls (call_id, line_id, action, forward_to, from_number)
    values (p_call_id, line.id, v_action, v_forward, coalesce(p_from_number, ''));
  exception when unique_violation then
    select * into existing from ai_live_calls where call_id = p_call_id;
    select count(*)::int into v_live
      from ai_live_calls
      where line_id = line.id
        and action = 'accept'
        and ended_at is null
        and started_at > now() - interval '3 hours';
    return jsonb_build_object(
      'action', existing.action,
      'forward_to', existing.forward_to,
      'idempotent', true,
      'line_id', line.id,
      'live_accepts', v_live,
      'max_concurrent', line.max_concurrent,
      'retell_phone', line.retell_phone_e164,
      'shop_phone', line.shop_phone_e164,
      'at_cap', v_live >= line.max_concurrent
    );
  end;

  return jsonb_build_object(
    'action', v_action,
    'forward_to', v_forward,
    'idempotent', false,
    'line_id', line.id,
    'live_accepts', v_live,
    'max_concurrent', line.max_concurrent,
    'retell_phone', line.retell_phone_e164,
    'shop_phone', line.shop_phone_e164,
    'at_cap', v_live >= line.max_concurrent
  );
end;
$$;

create or replace function public.release_ai_call(p_call_id text) returns jsonb
language plpgsql
set search_path = public
as $$
declare
  existing ai_live_calls%rowtype;
  line ai_lines%rowtype;
  v_live integer;
begin
  if p_call_id is null or length(trim(p_call_id)) = 0 then
    return jsonb_build_object('found', false);
  end if;

  select * into existing from ai_live_calls where call_id = p_call_id for update;
  if not found then
    return jsonb_build_object('found', false);
  end if;

  if existing.ended_at is null then
    update ai_live_calls set ended_at = now() where call_id = p_call_id;
  end if;

  select * into line from ai_lines where id = existing.line_id;
  select count(*)::int into v_live
    from ai_live_calls
    where line_id = line.id
      and action = 'accept'
      and ended_at is null
      and started_at > now() - interval '3 hours';

  return jsonb_build_object(
    'found', true,
    'line_id', line.id,
    'retell_phone', line.retell_phone_e164,
    'shop_phone', line.shop_phone_e164,
    'live_accepts', v_live,
    'max_concurrent', line.max_concurrent,
    'below_cap', v_live < line.max_concurrent
  );
end;
$$;

revoke all on function public.claim_ai_inbound(text, text, text, text) from public;
revoke all on function public.claim_ai_inbound(text, text, text, text) from anon;
revoke all on function public.claim_ai_inbound(text, text, text, text) from authenticated;
grant execute on function public.claim_ai_inbound(text, text, text, text) to service_role;

revoke all on function public.release_ai_call(text) from public;
revoke all on function public.release_ai_call(text) from anon;
revoke all on function public.release_ai_call(text) from authenticated;
grant execute on function public.release_ai_call(text) to service_role;

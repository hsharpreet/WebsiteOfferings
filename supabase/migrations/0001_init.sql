-- 0001_init.sql  -- DRAFT: review in ticket T-1.2 before applying.
-- Core schema, RLS and the double-booking guard. See docs/04-data-model.md.

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ---------- tables ----------
create table tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$'),
  name text not null,
  kind text not null default 'barbershop' check (kind in ('barbershop','salon')),
  timezone text not null default 'America/Edmonton',
  phone text, address text, instagram text,
  plan text not null default 'trial' check (plan in ('trial','founding','standard','cancelled')),
  status text not null default 'draft' check (status in ('draft','live','suspended')),
  stripe_customer_id text unique,
  trial_ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table tenant_members (
  tenant_id uuid not null references tenants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner','staff')),
  primary key (tenant_id, user_id)
);

create table domains (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  hostname text not null unique,
  cf_hostname_id text,
  ssl_status text not null default 'pending',
  created_at timestamptz not null default now()
);

create table sites (
  tenant_id uuid primary key references tenants(id) on delete cascade,
  theme text not null default 'modern' check (theme in ('classic','modern','luxe','street')),
  content jsonb not null default '{"version":1}',
  seo jsonb not null default '{}',
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

create table media (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  storage_path text not null,
  alt text, sort int not null default 0,
  rights_confirmed boolean not null default false,
  created_at timestamptz not null default now()
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null, photo_path text, bio text,
  active boolean not null default true, sort int not null default 0
);

create table services (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  name text not null,
  duration_min int not null check (duration_min between 5 and 480),
  buffer_min int not null default 0 check (buffer_min between 0 and 120),
  price_cents int check (price_cents >= 0),
  active boolean not null default true, sort int not null default 0
);

create table staff_services (
  tenant_id uuid not null references tenants(id) on delete cascade,
  staff_id uuid not null references staff(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  duration_min_override int, price_cents_override int,
  primary key (staff_id, service_id)
);

-- weekly rule: weekday + times. exception: on_date (+ closed, or special times).
create table availability_rules (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  staff_id uuid references staff(id) on delete cascade,  -- null = whole shop
  weekday smallint check (weekday between 0 and 6),       -- 0 = Sunday
  on_date date,
  start_time time, end_time time,
  closed boolean not null default false,
  check ((weekday is not null) <> (on_date is not null)),
  check (closed or (start_time is not null and end_time is not null and start_time < end_time))
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id) on delete cascade,
  staff_id uuid not null references staff(id),
  service_id uuid not null references services(id),
  client_name text not null, client_phone text not null, client_email text,
  during tstzrange not null,
  status text not null default 'confirmed' check (status in ('pending','confirmed','cancelled','no_show','completed')),
  source text not null default 'web' check (source in ('web','walk_in','voice')),
  manage_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now(),
  constraint no_overlap exclude using gist (staff_id with =, during with &&)
    where (status in ('confirmed','pending'))
);
create index on appointments (tenant_id, during);

-- ---------- RLS ----------
create or replace function is_member(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from tenant_members m where m.tenant_id = t and m.user_id = auth.uid());
$$;

do $$
declare t text;
begin
  foreach t in array array['domains','media','staff','services','staff_services','availability_rules','appointments']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy member_all on %I for all using (is_member(tenant_id)) with check (is_member(tenant_id))', t);
  end loop;
end $$;

alter table tenants enable row level security;
create policy member_read  on tenants for select using (is_member(id));
create policy member_write on tenants for update using (is_member(id)) with check (is_member(id));
-- tenant creation happens in a server route (service role) that also inserts the owner membership.

alter table sites enable row level security;
create policy member_all on sites for all using (is_member(tenant_id)) with check (is_member(tenant_id));

alter table tenant_members enable row level security;
create policy self_read on tenant_members for select using (user_id = auth.uid());

-- No anon policies on purpose: public site content and slots are served by server routes.

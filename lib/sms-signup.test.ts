import { describe, expect, it } from "vitest";
import { parseSmsSignup } from "@/lib/sms-signup";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.append(k, v);
  return f;
}

const base = { name: "Jordan Smith", email: "jordan@example.com", phone: "(403) 555-0123" };

describe("/sms-updates form", () => {
  it("submits fine with the SMS box unticked (no smsOptIn field posted)", () => {
    const r = parseSmsSignup(form(base));
    expect(r).toEqual({ ok: true, value: { ...base, smsOptIn: false } });
  });

  it("records the opt-in only when the box is ticked", () => {
    const r = parseSmsSignup(form({ ...base, smsOptIn: "yes" }));
    expect(r.ok && r.value.smsOptIn).toBe(true);
  });

  it("rejects a missing name, a bad email or a short phone", () => {
    expect(parseSmsSignup(form({ ...base, name: " " }))).toEqual({ ok: false, error: "name" });
    expect(parseSmsSignup(form({ ...base, email: "nope" }))).toEqual({ ok: false, error: "email" });
    expect(parseSmsSignup(form({ ...base, phone: "555" }))).toEqual({ ok: false, error: "phone" });
  });
});

import { afterEach, describe, expect, it } from "vitest";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_MAX_AGE,
  ADMIN_COOKIE_OPTIONS,
  ADMIN_PASSWORD_MIN_LEN,
  adminCookieForPassword,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";
import {
  cookieForPassword as leadsCookieForPassword,
  isLeadsCookieValid,
  LEADS_COOKIE,
} from "@/lib/leads/auth";

const prevAdmin = process.env.ADMIN_PASSWORD;
const prevLeads = process.env.LEADS_PASSWORD;

afterEach(() => {
  if (prevAdmin === undefined) delete process.env.ADMIN_PASSWORD;
  else process.env.ADMIN_PASSWORD = prevAdmin;
  if (prevLeads === undefined) delete process.env.LEADS_PASSWORD;
  else process.env.LEADS_PASSWORD = prevLeads;
});

describe("admin auth separation (Run 81)", () => {
  it("stays off when ADMIN_PASSWORD is unset or shorter than 12 characters, never falling back to LEADS_PASSWORD", () => {
    delete process.env.ADMIN_PASSWORD;
    process.env.LEADS_PASSWORD = "leads-valid-password-123";

    expect(adminEnabled()).toBe(false);
    expect(adminCookieForPassword("leads-valid-password-123")).toBeNull();
    expect(isAdminCookieValid("anything")).toBe(false);

    process.env.ADMIN_PASSWORD = "short-11-ch"; // 11 chars
    expect(process.env.ADMIN_PASSWORD.length).toBe(ADMIN_PASSWORD_MIN_LEN - 1);
    expect(adminEnabled()).toBe(false);
    expect(adminCookieForPassword("short-11-ch")).toBeNull();
  });

  it("uses a distinct cookie name, 8-hour SameSite=Strict options, and domain-separated HMAC from /leads", () => {
    const shared = "same-secret-password-99";
    process.env.ADMIN_PASSWORD = shared;
    process.env.LEADS_PASSWORD = shared;

    expect(ADMIN_COOKIE).toBe("bf_admin");
    expect(LEADS_COOKIE).toBe("bf_leads");
    expect(ADMIN_COOKIE).not.toBe(LEADS_COOKIE);
    expect(ADMIN_COOKIE_OPTIONS).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    expect(ADMIN_COOKIE_MAX_AGE).toBe(28800);

    const adminToken = adminCookieForPassword(shared);
    const leadsToken = leadsCookieForPassword(shared);
    expect(adminToken).toBeTruthy();
    expect(leadsToken).toBeTruthy();
    expect(adminToken).not.toBe(leadsToken);

    // Even if both env vars somehow held the same password, the tokens cannot cross-validate.
    expect(isAdminCookieValid(adminToken!)).toBe(true);
    expect(isAdminCookieValid(leadsToken!)).toBe(false);
    expect(isLeadsCookieValid(leadsToken!)).toBe(true);
    expect(isLeadsCookieValid(adminToken!)).toBe(false);
  });

  it("rejects wrong passwords and tampered tokens", () => {
    process.env.ADMIN_PASSWORD = "correct-admin-pass-2026";
    const token = adminCookieForPassword("correct-admin-pass-2026");
    expect(token).toBeTruthy();
    expect(adminCookieForPassword("wrong-admin-pass-2026")).toBeNull();
    expect(adminCookieForPassword("")).toBeNull();
    expect(isAdminCookieValid(undefined)).toBe(false);
    expect(isAdminCookieValid("")).toBe(false);
    expect(isAdminCookieValid(`${token!.slice(0, -1)}${token!.endsWith("a") ? "b" : "a"}`)).toBe(false);
  });
});

import { describe, expect, it, vi } from "vitest";
import { createSupabaseRepo, recordToRow, rowToRecord, type BookingDb } from "@/lib/booking/repo-supabase";
import type { BookingRecord } from "@/lib/booking/save";
import { DbError } from "@/lib/db";

// Mocked client only: no database, no network.
const record: BookingRecord = {
  id: "11111111-1111-4111-8111-111111111111",
  token: "tok123",
  slug: "royal-fades",
  serviceId: "cut",
  staffId: "sam",
  date: "2026-12-15",
  startMin: 600,
  durationMin: 45,
  bufferMin: 15,
  name: "Alex",
  phone: "+17805550123",
  email: "",
  smsConsent: { given: true, version: "v1", at: "2026-12-10T17:00:00.000Z", locale: "fr" },
  idempotencyKey: "key-1",
  createdAt: "2026-12-10T17:00:00.000Z",
  status: "booked",
  remindersSent: [],
  confirmedAt: null,
  cancelledAt: null,
  updatedAt: "2026-12-10T17:00:00.000Z",
};
const row = recordToRow(record, "America/Edmonton");

function setup(over: Partial<BookingDb> = {}) {
  const db = {
    select: vi.fn<BookingDb["select"]>(over.select ?? (async () => [])),
    insert: vi.fn<BookingDb["insert"]>(over.insert ?? (async () => row)),
    update: vi.fn<BookingDb["update"]>(over.update ?? (async () => [row])),
  };
  return { db, repo: createSupabaseRepo({ db, timezoneFor: async () => "America/Edmonton" }) };
}

const pgFail = (code: string, constraint: string) =>
  new DbError(409, JSON.stringify({ code, message: `violates constraint "${constraint}"` }));
const overlap = pgFail("23P01", "bookings_no_overlap");
const keyTaken = pgFail("23505", "bookings_slug_key_unique");
const throws = (error: Error) => async () => {
  throw error;
};

describe("row mapping", () => {
  it("round-trips a record", () => {
    expect(rowToRecord(row)).toEqual(record);
  });

  it("sends the shop's zone and never the generated `during` column", async () => {
    const { db, repo } = setup();
    await repo.insert(record);
    expect(db.insert).toHaveBeenCalledWith("bookings", row);
    expect(row.timezone).toBe("America/Edmonton");
    expect(row).not.toHaveProperty("during");
  });

  it("stores no consent details when the box was not ticked", () => {
    const r = recordToRow({ ...record, smsConsent: { given: false } }, "America/Edmonton");
    expect(r).toMatchObject({ sms_consent: false, sms_consent_at: null, sms_consent_version: null, sms_consent_locale: null });
    expect(rowToRecord(r).smsConsent).toEqual({ given: false });
  });

  it("normalises Postgres timestamps to UTC ISO", () => {
    expect(rowToRecord({ ...row, created_at: "2026-12-10T10:00:00-07:00" }).createdAt).toBe("2026-12-10T17:00:00.000Z");
  });
});

describe("insert errors", () => {
  it("maps an overlap (23P01) to conflict", async () => {
    const { repo } = setup({ insert: throws(overlap) });
    expect(await repo.insert(record)).toEqual({ ok: false, reason: "conflict" });
  });

  it.each([
    ["the unique key", keyTaken],
    ["the overlap rule", overlap],
  ])("returns the first booking when a double tap trips %s", async (_name, error) => {
    const { repo } = setup({ insert: throws(error), select: async () => [row] });
    expect(await repo.insert(record)).toEqual({ ok: true, booking: record, duplicate: true });
  });

  it.each([
    ["another unique constraint", pgFail("23505", "bookings_token_unique")],
    ["an outage", new DbError(503, "<html>down</html>")],
  ])("throws on %s", async (_name, error) => {
    const { repo } = setup({ insert: throws(error) });
    await expect(repo.insert(record)).rejects.toBe(error);
  });
});

describe("busyFor", () => {
  it("asks only for non-cancelled rows of that shop and date, buffer included", async () => {
    const { db, repo } = setup({ select: async () => [row, { ...row, start_min: 720 }] });
    expect(await repo.busyFor("royal-fades", "2026-12-15", record.id)).toEqual({
      sam: [
        { start: 600, end: 660 },
        { start: 720, end: 780 },
      ],
    });
    const query = db.select.mock.calls[0][1];
    expect(query).toContain("slug=eq.royal-fades");
    expect(query).toContain("booking_date=eq.2026-12-15");
    expect(query).toContain("status=neq.cancelled");
    expect(query).toContain(`id=neq.${record.id}`);
    expect(query).not.toContain("client_");
  });
});

describe("lookups", () => {
  it("encodes values so they cannot add filters", async () => {
    const { db, repo } = setup();
    expect(await repo.findByToken("a&status=eq.x")).toBeNull();
    expect(db.select.mock.calls[0][1]).toContain("token=eq.a%26status%3Deq.x&");
  });

  it("encodes the + in a phone number and skips cancelled rows", async () => {
    const { db, repo } = setup();
    await repo.findUpcomingByPhone("+17805550123");
    expect(db.select.mock.calls[0][1]).toContain("client_phone=eq.%2B17805550123&status=neq.cancelled");
  });

  it("reads every page of active bookings", async () => {
    const { db, repo } = setup();
    db.select.mockResolvedValueOnce(Array(1000).fill(row)).mockResolvedValueOnce([row]);
    expect(await repo.listActive()).toHaveLength(1001);
    expect(db.select.mock.calls[1][1]).toContain("offset=1000");
  });
});

describe("changes", () => {
  const move = { date: "2026-12-16", startMin: 660, staffId: "sam", updatedAt: record.createdAt };

  it("reschedule resets reminders", async () => {
    const { db, repo } = setup();
    expect((await repo.reschedule(record.id, move)).ok).toBe(true);
    expect(db.update.mock.calls[0][2]).toMatchObject({ booking_date: "2026-12-16", start_min: 660, reminders_sent: [] });
  });

  it("reschedule onto taken time, or an unknown id, is a conflict", async () => {
    for (const update of [throws(overlap), async () => []]) {
      const { repo } = setup({ update });
      expect(await repo.reschedule(record.id, move)).toEqual({ ok: false, reason: "conflict" });
    }
  });

  it("updateStatus leaves times it was not given alone", async () => {
    const { db, repo } = setup();
    await repo.updateStatus(record.id, { status: "cancelled", cancelledAt: record.createdAt, updatedAt: record.createdAt });
    expect(db.update.mock.calls[0][2]).toEqual({ status: "cancelled", cancelled_at: record.createdAt, updated_at: record.createdAt });
  });

  it("markRemindersSent merges without repeats", async () => {
    const { db, repo } = setup({ select: async () => [{ ...row, reminders_sent: ["24h"] }] });
    await repo.markRemindersSent(record.id, ["24h", "2h"]);
    expect(db.update).toHaveBeenCalledWith("bookings", `id=eq.${record.id}`, { reminders_sent: ["24h", "2h"] });
  });

  it("markRemindersSent returns null for an unknown id", async () => {
    const { db, repo } = setup();
    expect(await repo.markRemindersSent(record.id, ["2h"])).toBeNull();
    expect(db.update).not.toHaveBeenCalled();
  });
});

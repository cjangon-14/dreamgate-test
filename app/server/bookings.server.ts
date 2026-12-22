/**
 * Shared bookings, so a visit booked on the public site shows up for staff.
 *
 * This is a public demo, so the server keeps no contact details: guests'
 * initials, and a keyed hash of their email for lookups. Names, phone numbers
 * and requests stay in the guest's own browser. Guest bookings are deleted
 * after KEEP_DAYS.
 */
import { randomInt } from "node:crypto";
import { catalog, cancellationPolicy, type PaymentMethod } from "~/data/bookings";
import { addDays, parseDateKey } from "~/lib/dates";
import { describeSelection } from "~/lib/booking/describe";
import { parseSelection } from "~/lib/booking/parse";
import { quoteBooking } from "~/lib/booking/pricing";
import type { BookingKind, BookingSelection } from "~/lib/booking/types";
import { isEmail, validateSelection } from "~/lib/booking/validation";
import { getDb } from "./db.server";
import { HttpError } from "./http.server";
import { resortToday } from "./resort-day.server";
import { matches, sign } from "./secret.server";

export const KEEP_DAYS = 7;
const DAILY_LIMIT = 300;
const CODE_LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const METHODS: PaymentMethod[] = ["card", "ewallet", "pay-at-resort"];

interface Row {
  code: string;
  source: "guest" | "sample";
  kind: BookingKind;
  start_date: string;
  end_date: string;
  selection: BookingSelection;
  initials: string;
  email_hash: string;
  total: number;
  status: 0 | 1 | 2;
  payment_method: PaymentMethod | null;
  reference_no: string | null;
  created_at: Date | string;
  cancelled_at: Date | string | null;
  checked_in_at: Date | string | null;
}

const iso = (value: Date | string | null) => (value ? new Date(value).toISOString() : null);
const cleanCode = (code: unknown) => (typeof code === "string" ? code.trim().toUpperCase().slice(0, 40) : "");
const emailHash = (email: string) => sign("email", email.trim().toLowerCase());
/** Proves the caller made the booking. Staff see references, so a reference alone isn't enough to change one. */
const manageKey = (code: string) => sign("manage", code);

/** What a guest gets back about their own booking. */
function guestView(row: Row) {
  return {
    code: row.code,
    selection: row.selection,
    status: row.status,
    method: row.payment_method,
    referenceNo: row.reference_no,
    createdAt: iso(row.created_at)!,
    cancelledAt: iso(row.cancelled_at),
    checkedInAt: iso(row.checked_in_at),
  };
}
export type SharedBooking = ReturnType<typeof guestView>;

/** What staff see. */
function staffView(row: Row) {
  const { title, facts } = describeSelection(row.selection, catalog);
  const s = row.selection;
  return {
    code: row.code,
    kind: row.kind,
    title,
    facts,
    guest: row.initials,
    partySize: s.adults + s.children + (s.kind === "day-pass" ? s.infants : 0),
    startDate: row.start_date,
    endDate: row.end_date,
    total: row.total,
    status: row.status,
    payOnArrival: row.payment_method === "pay-at-resort",
    checkedInAt: iso(row.checked_in_at),
    sample: row.source === "sample",
  };
}
export type StaffBooking = ReturnType<typeof staffView>;

const dates = (s: BookingSelection) => (s.kind === "stay" ? [s.checkIn, s.checkOut] : [s.date, s.date]);

async function findRow(code: string): Promise<Row> {
  const [row] = await (await getDb()).query<Row>("select * from bookings where code = $1", [code]);
  if (!row) throw new HttpError(404, "Booking not found.");
  return row;
}

async function ownRow(code: unknown, key: unknown): Promise<Row> {
  const clean = cleanCode(code);
  if (!matches(manageKey(clean), key)) throw new HttpError(404, "Booking not found.");
  return findRow(clean);
}

// ─── Guests ─────────────────────────────────────────────────────────────────

export async function createSharedBooking(body: Record<string, unknown>) {
  const selection = parseSelection(body.selection, catalog);
  if (!selection) throw new HttpError(400, "Choose what you'd like to book.");
  const problem = Object.values(validateSelection(selection, catalog))[0];
  if (problem) throw new HttpError(422, problem);
  const { email, initials } = body;
  if (typeof email !== "string" || email.length > 254 || !isEmail(email)) throw new HttpError(422, "Enter a valid email address.");
  if (typeof initials !== "string" || !/^\p{L}{1,2}$/u.test(initials)) throw new HttpError(422, "Enter the guest's initials.");
  const { total } = quoteBooking(selection, catalog);
  if (total <= 0) throw new HttpError(422, "This booking has nothing to pay for yet.");

  const db = await getDb();
  await db.query(
    `delete from bookings where (source = 'guest' and created_at < now() - make_interval(days => $1))
       or (source = 'sample' and end_date < $2)`,
    [KEEP_DAYS, addDays(resortToday(), -1)],
  );
  const [{ recent }] = await db.query<{ recent: number }>(
    "select count(*)::int as recent from bookings where source = 'guest' and created_at > now() - interval '1 day'",
  );
  if (recent >= DAILY_LIMIT) throw new HttpError(429, "The shared demo is full for today.");

  const code = `DG-${Array.from({ length: 8 }, () => CODE_LETTERS[randomInt(CODE_LETTERS.length)]).join("")}`;
  const [start, end] = dates(selection);
  const [row] = await db.query<Row>(
    `insert into bookings (code, source, kind, start_date, end_date, selection, initials, email_hash, total)
     values ($1, 'guest', $2, $3, $4, $5::jsonb, $6, $7, $8) returning *`,
    [code, selection.kind, start, end, JSON.stringify(selection), initials.toUpperCase(), emailHash(email), Math.round(total)],
  );
  return { booking: guestView(row), manageKey: manageKey(code) };
}

export async function getSharedBooking(code: unknown, key: unknown) {
  return guestView(await ownRow(code, key));
}

/** Reference plus email, for a booking made on another device. */
export async function lookupSharedBooking(body: Record<string, unknown>) {
  const code = cleanCode(body.code);
  const email = typeof body.email === "string" ? body.email : "";
  const row = await findRow(code).catch((error) => {
    if (error instanceof HttpError && error.status === 404) return null;
    throw error;
  });
  if (!row || !matches(row.email_hash, emailHash(email))) {
    throw new HttpError(404, "We couldn't find a booking with that code and email.");
  }
  return { booking: guestView(row), manageKey: manageKey(row.code), initials: row.initials };
}

export async function changeSharedBooking(code: unknown, key: unknown, body: Record<string, unknown>) {
  const row = await ownRow(code, key);
  const db = await getDb();

  if (body.action === "pay") {
    const method = METHODS.find((m) => m === body.method);
    if (!method) throw new HttpError(422, "Choose a payment method.");
    const [paid] = await db.query<Row>(
      `update bookings set status = 1, payment_method = $2, reference_no = $3
       where code = $1 and status = 0 returning *`,
      [row.code, method, `REF-${randomInt(100000, 1000000)}`],
    );
    if (paid) return guestView(paid);
    const current = await findRow(row.code);
    if (current.status === 2) throw new HttpError(409, "This booking was cancelled.");
    return guestView(current);
  }

  if (body.action === "cancel") {
    const { cancellable } = cancellationPolicy({ kind: row.kind, slot_date: row.start_date, end_date: row.end_date, status: row.status });
    const [cancelled] = cancellable
      ? await db.query<Row>(
          `update bookings set status = 2, cancelled_at = now()
           where code = $1 and status in (0, 1) and checked_in_at is null returning *`,
          [row.code],
        )
      : [];
    if (!cancelled) throw new HttpError(409, "This booking can no longer be cancelled online. Please contact the resort.");
    return guestView(cancelled);
  }

  throw new HttpError(400, "Unknown action.");
}

// ─── Staff ──────────────────────────────────────────────────────────────────

/** Made-up arrivals for today, so the staff list is never empty. */
async function seedToday(today: string) {
  const [ticket, express] = catalog.ticketTypes;
  const samples: Array<{ initials: string; status: 0 | 1; method: PaymentMethod | null; selection: BookingSelection }> = [
    { initials: "AR", status: 1, method: "card", selection: { kind: "day-pass", date: today, ticketTypeId: ticket.id, adults: 2, children: 2, infants: 0, addOns: {} } },
    { initials: "JT", status: 1, method: "ewallet", selection: { kind: "day-pass", date: today, ticketTypeId: express.id, adults: 4, children: 0, infants: 0, addOns: {} } },
    { initials: "LM", status: 1, method: "pay-at-resort", selection: { kind: "cabana", date: today, cabanaId: catalog.cabanas[0].id, slot: "full-day", adults: 2, children: 1, includePasses: true, addOns: {} } },
    { initials: "KS", status: 1, method: "card", selection: { kind: "stay", checkIn: today, checkOut: addDays(today, 2), roomId: catalog.rooms[0].id, rooms: 1, adults: 2, children: 0 } },
    { initials: "PV", status: 0, method: null, selection: { kind: "day-pass", date: today, ticketTypeId: ticket.id, adults: 1, children: 1, infants: 1, addOns: {} } },
  ];
  const values: unknown[] = [];
  const rows = samples.map((s, i) => {
    const [start, end] = dates(s.selection);
    const at = values.push(
      `DG-DEMO-${today.slice(5).replace("-", "")}-${i + 1}`, s.selection.kind, start, end, JSON.stringify(s.selection),
      s.initials, "", Math.round(quoteBooking(s.selection, catalog).total), s.status, s.method,
    ) - 9;
    const p = (n: number) => `$${at + n}`;
    return `(${p(0)}, 'sample', ${p(1)}, ${p(2)}, ${p(3)}, ${p(4)}::jsonb, ${p(5)}, ${p(6)}, ${p(7)}::int, ${p(8)}::smallint, ${p(9)})`;
  });
  await (await getDb()).query(
    `insert into bookings (code, source, kind, start_date, end_date, selection, initials, email_hash, total, status, payment_method)
     values ${rows.join(", ")} on conflict (code) do nothing`,
    values,
  );
}

export async function listStaffBookings(date: string | null): Promise<{ date: string; today: string; bookings: StaffBooking[] }> {
  const today = resortToday();
  const day = date ?? today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !parseDateKey(day)) throw new HttpError(400, "Choose a valid date.");
  if (day === today) await seedToday(today);
  const rows = await (await getDb()).query<Row>(
    `select * from bookings where start_date <= $1 and end_date >= $1
       and (source = 'sample' or created_at > now() - make_interval(days => $2))
     order by checked_in_at is not null, start_date desc, created_at desc, code limit 200`,
    [day, KEEP_DAYS],
  );
  return { date: day, today, bookings: rows.map(staffView) };
}

export async function setCheckedIn(code: unknown, checkedIn: boolean): Promise<StaffBooking> {
  const clean = cleanCode(code);
  const today = resortToday();
  const [row] = await (await getDb()).query<Row>(
    checkedIn
      ? `update bookings set checked_in_at = now()
         where code = $1 and status = 1 and checked_in_at is null and start_date <= $2 and end_date >= $2 returning *`
      : `update bookings set checked_in_at = null
         where code = $1 and checked_in_at is not null and start_date <= $2 and end_date >= $2 returning *`,
    [clean, today],
  );
  if (row) return staffView(row);

  const current = await findRow(clean);
  if (!checkedIn) throw new HttpError(409, "That check-in can't be undone.");
  if (current.checked_in_at) throw new HttpError(409, "This guest is already checked in.");
  if (current.status === 2) throw new HttpError(409, "This booking was cancelled.");
  if (current.status === 0) throw new HttpError(409, "This booking hasn't been paid for yet.");
  throw new HttpError(409, "This booking isn't for today.");
}

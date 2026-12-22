/**
 * Booking store (demo).
 *
 * This browser's copy of its bookings, kept in localStorage. app/api/bookings
 * also shares them with the staff console when the demo database is available. Totals
 * are always recomputed here from the catalogue rather than trusted from the
 * UI. No payment is ever taken — "payment" only flips the status.
 */
import { addOns, cabanas, rooms, ticketTypes } from "~/data/resort";
import { addDays, daysBetween, todayKey } from "~/lib/dates";
import { describeSelection } from "~/lib/booking/describe";
import { quoteBooking, type PricingCatalog } from "~/lib/booking/pricing";
import type { BookingKind, BookingSelection, GuestDetails, Quote } from "~/lib/booking/types";
import { validateGuest, validateSelection } from "~/lib/booking/validation";


/** 0 awaiting payment · 1 confirmed · 2 cancelled · 3 completed */
export type BookingStatus = 0 | 1 | 2 | 3;

export type PaymentMethod = "card" | "ewallet" | "pay-at-resort";

export interface BookingResponse {
  id: number;
  booking_code: string;
  kind: BookingKind;
  title: string;
  name: string;
  email: string;
  mobile_no: string;
  guest: GuestDetails;
  /** First day of the visit or check-in date (YYYY-MM-DD). */
  slot_date: string;
  /** Check-out date for stays. */
  end_date?: string;
  selection: BookingSelection;
  quote: Quote;
  base_amount: number;
  status: BookingStatus;
  payment_details: {
    amount_due: string;
    expires_at: string;
    reference_no: string | null;
    method: PaymentMethod | null;
    status: 0 | 1;
  };
  created_at: string;
  cancelled_at?: string;
  /** Set by staff on arrival. */
  checked_in_at?: string;
  /** Present when the booking is also in the shared demo database; proves this browser made it. */
  manage_key?: string;
  /** "device" = made in this browser; "sample" = demo data for lookups. */
  source: "device" | "sample";
}

export interface CreateBookingPayload {
  selection: BookingSelection;
  guest: GuestDetails;
}

const STORAGE_KEY = "dreamGateResortBookings:v2";

export const catalog: PricingCatalog = { ticketTypes, addOns, cabanas, rooms };

export const SAMPLE_LOOKUP = { code: "DG-SAMPLE-STAY", email: "guest@dreamgate.example" };

const isBrowser = () => typeof window !== "undefined";

const generateCode = (): string => {
  const time = Date.now().toString(36).toUpperCase().slice(-5);
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DG-${time}${random}`;
};

const normalizeCode = (code: string) => code.trim().toUpperCase();

export function buildBooking(
  payload: CreateBookingPayload,
  overrides: Partial<BookingResponse> = {},
): BookingResponse {
  const { selection, guest } = payload;
  const quote = quoteBooking(selection, catalog);
  const code = overrides.booking_code ?? generateCode();
  const start = selection.kind === "stay" ? selection.checkIn : selection.date;
  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    booking_code: code,
    kind: selection.kind,
    title: describeSelection(selection, catalog).title,
    name: `${guest.firstName.trim()} ${guest.lastName.trim()}`,
    email: guest.email.trim().toLowerCase(),
    mobile_no: guest.mobile.trim(),
    guest,
    slot_date: start,
    end_date: selection.kind === "stay" ? selection.checkOut : undefined,
    selection,
    quote,
    base_amount: quote.total,
    status: 0,
    payment_details: {
      amount_due: quote.total.toFixed(2),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      reference_no: null,
      method: null,
      status: 0,
    },
    created_at: new Date().toISOString(),
    source: "device",
    ...overrides,
  };
}

function createSampleBookings(): BookingResponse[] {
  const guest: GuestDetails = {
    firstName: "Sample",
    lastName: "Guest",
    email: SAMPLE_LOOKUP.email,
    mobile: "+63 917 000 0000",
  };
  const stayIn = addDays(todayKey(), 21);
  return [
    buildBooking(
      {
        guest,
        selection: { kind: "stay", checkIn: stayIn, checkOut: addDays(stayIn, 3), roomId: "family-suite", rooms: 1, adults: 2, children: 2 },
      },
      {
        id: 1,
        booking_code: SAMPLE_LOOKUP.code,
        status: 1,
        source: "sample",
        payment_details: { amount_due: "0.00", expires_at: new Date().toISOString(), reference_no: "REF-SAMPLE1", method: "card", status: 1 },
      },
    ),
    buildBooking(
      {
        guest,
        selection: { kind: "day-pass", date: addDays(todayKey(), 6), ticketTypeId: "express", adults: 2, children: 1, infants: 0, addOns: { locker: 1 } },
      },
      { id: 2, booking_code: "DG-SAMPLE-DAY", source: "sample" },
    ),
  ];
}

function load(): BookingResponse[] {
  if (!isBrowser()) return createSampleBookings();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : null;
    if (Array.isArray(parsed) && parsed.length > 0) return parsed as BookingResponse[];
  } catch {
    // fall through and reseed
  }
  const seeded = createSampleBookings();
  save(seeded);
  return seeded;
}

function save(bookings: BookingResponse[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // storage full or disabled — the booking still works for this session
  }
}

function update(code: string, change: (booking: BookingResponse) => BookingResponse): BookingResponse {
  const bookings = load();
  const index = bookings.findIndex((b) => normalizeCode(b.booking_code) === normalizeCode(code));
  if (index === -1) throw new Error("Booking not found");
  bookings[index] = change(bookings[index]);
  save(bookings);
  return bookings[index];
}

/** Display status: confirmed bookings whose dates have passed become "completed". */
type Schedule = Pick<BookingResponse, "kind" | "slot_date" | "end_date" | "status" | "checked_in_at">;

export function effectiveStatus(booking: Schedule): BookingStatus {
  const lastDay = booking.end_date ?? booking.slot_date;
  if (booking.status === 1 && lastDay < todayKey()) return 3;
  return booking.status;
}

/** Free cancellation: 72h before check-in for stays, 48h before the visit otherwise. */
export function cancellationPolicy(booking: Schedule) {
  const hours = booking.kind === "stay" ? 72 : 48;
  const daysAhead = daysBetween(todayKey(), booking.slot_date);
  const status = effectiveStatus(booking);
  const cancellable = (status === 0 || status === 1) && !booking.checked_in_at && daysAhead * 24 >= hours;
  return { hours, cancellable };
}

// ─── Queries ────────────────────────────────────────────────────────────────

export const getMyBookings = async (): Promise<BookingResponse[]> =>
  load()
    .filter((b) => b.source === "device")
    .sort((a, b) => a.slot_date.localeCompare(b.slot_date));

export const getBookingByCode = async (code: string): Promise<BookingResponse> => {
  const booking = load().find((b) => normalizeCode(b.booking_code) === normalizeCode(code));
  if (!booking) throw new Error("Booking not found");
  return booking;
};

export const findBooking = async (code: string, email: string): Promise<BookingResponse> => {
  const booking = await getBookingByCode(code).catch(() => null);
  if (!booking || booking.email !== email.trim().toLowerCase()) {
    throw new Error("We couldn't find a booking with that code and email.");
  }
  return booking;
};

export const getBookingStatus = async (code: string): Promise<BookingStatus> =>
  effectiveStatus(await getBookingByCode(code));

// ─── Mutations ──────────────────────────────────────────────────────────────

/** Validates and prices a booking without saving it. */
export function prepareBooking(payload: CreateBookingPayload): BookingResponse {
  const errors = { ...validateSelection(payload.selection, catalog), ...validateGuest(payload.guest) };
  const first = Object.values(errors)[0];
  if (first) throw new Error(first);
  const booking = buildBooking(payload);
  if (booking.quote.total <= 0) throw new Error("This booking has nothing to pay for yet.");
  return booking;
}

/** Adds a booking to this browser, or replaces the copy with the same reference. */
export function putBooking(booking: BookingResponse): BookingResponse {
  save([...load().filter((b) => b.booking_code !== booking.booking_code), booking]);
  return booking;
}

export const completeBookingPayment = async (
  code: string,
  method: PaymentMethod = "card",
): Promise<BookingResponse> =>
  update(code, (booking) => {
    if (booking.status === 2) throw new Error("This booking was cancelled.");
    return {
      ...booking,
      status: 1,
      payment_details: {
        ...booking.payment_details,
        method,
        reference_no: `REF-${Math.floor(100000 + Math.random() * 900000)}`,
        status: method === "pay-at-resort" ? 0 : 1,
      },
    };
  });

export const cancelBooking = async (code: string): Promise<BookingResponse> =>
  update(code, (booking) => {
    if (!cancellationPolicy(booking).cancellable) {
      throw new Error("This booking can no longer be cancelled online. Please contact the resort.");
    }
    return { ...booking, status: 2, cancelled_at: new Date().toISOString() };
  });

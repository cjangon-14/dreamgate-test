/**
 * Bookings API for the pages.
 *
 * Every booking is kept in this browser (~/data/bookings). When the shared demo
 * database is available, the booking is also stored there, without contact
 * details, so it appears in the staff console and picks up check-ins. When it
 * isn't, everything still works in this browser alone.
 */
import * as local from "~/data/bookings";
import type { BookingResponse, CreateBookingPayload, PaymentMethod } from "~/data/bookings";
import type { SharedBooking } from "~/server/bookings.server";

export { cancellationPolicy, effectiveStatus, SAMPLE_LOOKUP } from "~/data/bookings";
export type { BookingResponse, BookingStatus, CreateBookingPayload, PaymentMethod } from "~/data/bookings";

/** The shared database couldn't be used: not set up, full or unreachable. */
class Unavailable extends Error {}
/** The shared copy has expired, so this browser's copy is the only one left. */
class Expired extends Error {}

async function call<T>(path: string, body?: unknown, manageKey?: string): Promise<T> {
  const headers: Record<string, string> = { "x-dream-gate": "1" };
  if (manageKey) headers["x-manage-key"] = manageKey;
  if (body) headers["content-type"] = "application/json";
  let res: Response;
  try {
    res = await fetch(path, { method: body ? "POST" : "GET", headers, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(8000) });
  } catch {
    throw new Unavailable();
  }
  if (res.status === 429 || res.status >= 500) throw new Unavailable();
  const data = (await res.json().catch(() => {
    throw new Unavailable();
  })) as T & { error?: string };
  if (res.status === 404 && manageKey) throw new Expired();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
  return data;
}

function merge(booking: BookingResponse, shared: SharedBooking): BookingResponse {
  return {
    ...booking,
    status: shared.status,
    cancelled_at: shared.cancelledAt ?? undefined,
    checked_in_at: shared.checkedInAt ?? undefined,
    payment_details: {
      ...booking.payment_details,
      method: shared.method,
      reference_no: shared.referenceNo,
      status: shared.status === 1 && shared.method !== "pay-at-resort" ? 1 : 0,
    },
  };
}

const path = (code: string) => `/api/bookings/${encodeURIComponent(code)}`;

/** Picks up changes made by staff. Falls back to this browser's copy, for example once the shared one has expired. */
async function refresh(booking: BookingResponse): Promise<BookingResponse> {
  if (!booking.manage_key) return booking;
  try {
    const { booking: shared } = await call<{ booking: SharedBooking }>(path(booking.booking_code), undefined, booking.manage_key);
    return local.putBooking(merge(booking, shared));
  } catch {
    return booking;
  }
}

export const getMyBookings = async () => Promise.all((await local.getMyBookings()).map(refresh));

export const getBookingByCode = async (code: string) => refresh(await local.getBookingByCode(code));

const initial = (name: string) => /\p{L}/u.exec(name)?.[0] ?? "";

export async function createBooking(payload: CreateBookingPayload): Promise<BookingResponse> {
  const { selection, guest } = payload;
  const booking = local.prepareBooking(payload);
  try {
    const { booking: shared, manageKey } = await call<{ booking: SharedBooking; manageKey: string }>("/api/bookings", {
      selection,
      email: guest.email,
      initials: initial(guest.firstName) + initial(guest.lastName),
    });
    return local.putBooking({ ...booking, booking_code: shared.code, created_at: shared.createdAt, manage_key: manageKey });
  } catch (error) {
    if (error instanceof Unavailable) return local.putBooking(booking);
    throw error;
  }
}

export async function findBooking(code: string, email: string): Promise<BookingResponse> {
  try {
    return await refresh(await local.findBooking(code, email));
  } catch (notHere) {
    try {
      const found = await call<{ booking: SharedBooking; manageKey: string; initials: string }>("/api/bookings/lookup", { code, email });
      const booking = local.buildBooking(
        { selection: found.booking.selection, guest: { firstName: "Guest", lastName: found.initials, email, mobile: "" } },
        { booking_code: found.booking.code, created_at: found.booking.createdAt, manage_key: found.manageKey },
      );
      return local.putBooking(merge(booking, found.booking));
    } catch (error) {
      throw error instanceof Unavailable ? notHere : error;
    }
  }
}

export async function completeBookingPayment(code: string, method: PaymentMethod = "card"): Promise<BookingResponse> {
  const booking = await local.getBookingByCode(code);
  if (!booking.manage_key) return local.completeBookingPayment(code, method);
  return change(booking, { action: "pay", method }, () => local.completeBookingPayment(code, method));
}

export async function cancelBooking(code: string): Promise<BookingResponse> {
  const booking = await local.getBookingByCode(code);
  if (!booking.manage_key) return local.cancelBooking(code);
  return change(booking, { action: "cancel" }, () => local.cancelBooking(code));
}

async function change(booking: BookingResponse, body: Record<string, unknown>, locally: () => Promise<BookingResponse>) {
  try {
    const { booking: shared } = await call<{ booking: SharedBooking }>(path(booking.booking_code), body, booking.manage_key);
    return local.putBooking(merge(booking, shared));
  } catch (error) {
    if (error instanceof Expired) return locally();
    if (error instanceof Unavailable) throw new Error("We couldn't reach the resort. Please try again in a moment.");
    throw error;
  }
}

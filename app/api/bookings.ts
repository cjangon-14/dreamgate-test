/**
 * Bookings API. Delegates to the browser-local demo store in ~/data/bookings;
 * swap these functions for HTTP calls when a real booking backend exists.
 */
export {
  cancelBooking,
  cancellationPolicy,
  completeBookingPayment,
  createBooking,
  effectiveStatus,
  findBooking,
  getBookingByCode,
  getBookingStatus,
  getMyBookings,
  SAMPLE_LOOKUP,
} from "~/data/bookings";

export type {
  BookingResponse,
  BookingStatus,
  CreateBookingPayload,
  PaymentMethod,
} from "~/data/bookings";

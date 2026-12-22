import { addDays, daysBetween, isDateKey, todayKey } from "~/lib/dates";
import { cabanaRemaining, roomRemaining } from "./availability";
import type { PricingCatalog } from "./pricing";
import type { BookingSelection, GuestDetails } from "./types";

export const BOOKING_WINDOW_DAYS = 270;
export const MAX_DAY_PASS_GUESTS = 12;
export const MAX_STAY_NIGHTS = 14;
export const MAX_ROOMS = 4;

export type FieldErrors = Record<string, string>;

function validateDate(key: string, field: string, errors: FieldErrors, label = "a date") {
  const today = todayKey();
  if (!isDateKey(key)) {
    errors[field] = `Choose ${label}.`;
  } else if (key < today) {
    errors[field] = "That date has already passed.";
  } else if (key > addDays(today, BOOKING_WINDOW_DAYS)) {
    errors[field] = "Bookings open up to 9 months ahead.";
  }
}

export function validateSelection(selection: BookingSelection, catalog: PricingCatalog): FieldErrors {
  const errors: FieldErrors = {};

  if (selection.kind === "day-pass") {
    validateDate(selection.date, "date", errors, "your visit date");
    if (!catalog.ticketTypes.some((t) => t.id === selection.ticketTypeId)) {
      errors.ticketTypeId = "Choose a ticket type.";
    }
    if (selection.adults < 1) {
      errors.guests = "At least one adult (12+) is required on every booking.";
    } else if (selection.adults + selection.children > MAX_DAY_PASS_GUESTS) {
      errors.guests = `Online bookings are limited to ${MAX_DAY_PASS_GUESTS} paying guests. Contact us for groups.`;
    } else if (selection.infants > selection.adults * 2) {
      errors.guests = "Each adult can supervise up to two children under 3.";
    }
  }

  if (selection.kind === "cabana") {
    validateDate(selection.date, "date", errors, "your reservation date");
    const cabana = catalog.cabanas.find((c) => c.id === selection.cabanaId);
    if (!cabana) {
      errors.cabanaId = "Choose a cabana.";
    } else {
      const guests = selection.adults + selection.children;
      if (selection.adults < 1) {
        errors.guests = "At least one adult (12+) is required.";
      } else if (guests > cabana.maxGuests) {
        errors.guests = `${cabana.name} seats up to ${cabana.maxGuests} guests.`;
      }
      if (!errors.date && cabanaRemaining(cabana, selection.date, selection.slot) === 0) {
        errors.cabanaId = `${cabana.name} is fully booked for that time. Try another slot or date.`;
      }
    }
  }

  if (selection.kind === "stay") {
    validateDate(selection.checkIn, "checkIn", errors, "a check-in date");
    if (!isDateKey(selection.checkOut)) {
      errors.checkOut = "Choose a check-out date.";
    } else if (!errors.checkIn) {
      const nights = daysBetween(selection.checkIn, selection.checkOut);
      if (nights < 1) errors.checkOut = "Check-out must be after check-in.";
      else if (nights > MAX_STAY_NIGHTS) errors.checkOut = `Online stays are limited to ${MAX_STAY_NIGHTS} nights.`;
    }
    const room = catalog.rooms.find((r) => r.id === selection.roomId);
    if (!room) {
      errors.roomId = "Choose a room type.";
    } else {
      if (selection.rooms < 1 || selection.rooms > MAX_ROOMS) {
        errors.rooms = `Book between 1 and ${MAX_ROOMS} rooms.`;
      }
      if (selection.adults < selection.rooms) {
        errors.guests = "Each room needs at least one adult.";
      } else if (selection.adults > room.maxAdults * selection.rooms) {
        errors.guests = `${room.name} allows up to ${room.maxAdults} adults per room. Add a room or choose a larger room type.`;
      } else if (selection.adults + selection.children > room.maxGuests * selection.rooms) {
        errors.guests = `${room.name} sleeps up to ${room.maxGuests} guests per room. Add a room or choose a larger room type.`;
      }
      if (!errors.checkIn && !errors.checkOut && !errors.rooms) {
        const left = roomRemaining(room, selection.checkIn, selection.checkOut);
        if (left === 0) errors.roomId = `${room.name} is sold out for those dates.`;
        else if (left < selection.rooms) errors.rooms = `Only ${left} ${room.name} ${left === 1 ? "room is" : "rooms are"} left for those dates.`;
      }
    }
  }

  return errors;
}

const NAME_PATTERN = /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s'.-]*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const isEmail = (value: string) => EMAIL_PATTERN.test(value.trim());
const MOBILE_PATTERN = /^\+?[\d\s()-]{7,20}$/;

export function validateGuest(guest: GuestDetails): FieldErrors {
  const errors: FieldErrors = {};
  const first = guest.firstName.trim();
  const last = guest.lastName.trim();
  if (!first) errors.firstName = "First name is required.";
  else if (first.length < 2 || first.length > 50 || !NAME_PATTERN.test(first)) errors.firstName = "Use 2–50 letters (no numbers or symbols).";
  if (!last) errors.lastName = "Last name is required.";
  else if (last.length < 2 || last.length > 50 || !NAME_PATTERN.test(last)) errors.lastName = "Use 2–50 letters (no numbers or symbols).";
  if (!guest.email.trim()) errors.email = "Email is required.";
  else if (!isEmail(guest.email)) errors.email = "Enter a valid email address.";
  const digits = guest.mobile.replace(/\D/g, "");
  if (!guest.mobile.trim()) errors.mobile = "Mobile number is required.";
  else if (!MOBILE_PATTERN.test(guest.mobile.trim()) || digits.length < 7 || digits.length > 15) errors.mobile = "Enter a valid mobile number, e.g. +63 917 123 4567.";
  if ((guest.specialRequests ?? "").length > 500) errors.specialRequests = "Keep requests under 500 characters.";
  return errors;
}

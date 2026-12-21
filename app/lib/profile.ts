/**
 * Guest profile saved on this device (there is no account system). Used to
 * pre-fill the booking form and editable from My Bookings.
 */
import type { GuestDetails } from "~/lib/booking/types";

const KEY = "dreamGateGuestProfile";

export const emptyGuest: GuestDetails = {
  firstName: "",
  lastName: "",
  email: "",
  mobile: "",
  specialRequests: "",
};

export function loadGuestProfile(): GuestDetails | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...emptyGuest, ...(JSON.parse(raw) as GuestDetails), specialRequests: "" } : null;
  } catch {
    return null;
  }
}

export function saveGuestProfile(guest: GuestDetails) {
  if (typeof window === "undefined") return;
  const { specialRequests: _ignored, ...profile } = guest;
  window.localStorage.setItem(KEY, JSON.stringify(profile));
}

export function clearGuestProfile() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

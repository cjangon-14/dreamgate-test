import type { CabanaSlot } from "~/types";

export type BookingKind = "day-pass" | "cabana" | "stay";

export interface DayPassSelection {
  kind: "day-pass";
  date: string;
  ticketTypeId: string;
  adults: number;
  children: number;
  /** Under 3 — free, counted for capacity only. */
  infants: number;
  addOns: Record<string, number>;
}

export interface CabanaSelection {
  kind: "cabana";
  date: string;
  cabanaId: string;
  slot: CabanaSlot;
  adults: number;
  children: number;
  /** Add Standard Day Passes for every cabana guest. */
  includePasses: boolean;
  addOns: Record<string, number>;
}

export interface StaySelection {
  kind: "stay";
  checkIn: string;
  checkOut: string;
  roomId: string;
  rooms: number;
  adults: number;
  children: number;
}

export type BookingSelection = DayPassSelection | CabanaSelection | StaySelection;

export interface QuoteLine {
  label: string;
  detail?: string;
  amount: number;
  type?: "charge" | "discount" | "included";
}

export interface Quote {
  lines: QuoteLine[];
  subtotal: number;
  discount: number;
  total: number;
}

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  specialRequests?: string;
}

export const BOOKING_KIND_LABEL: Record<BookingKind, string> = {
  "day-pass": "Day Pass",
  cabana: "Cabana",
  stay: "Resort Stay",
};

export const CABANA_SLOT_LABEL: Record<CabanaSlot, string> = {
  morning: "Morning · 10:00–14:00",
  afternoon: "Afternoon · 14:00–18:00",
  "full-day": "Full day · 10:00–18:00",
};

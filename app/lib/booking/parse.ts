/** Rebuilds a booking selection from untrusted JSON, keeping only known fields and add-ons. */
import { parseDateKey, toDateKey } from "~/lib/dates";
import type { PricingCatalog } from "./pricing";
import { CABANA_SLOT_LABEL, type BookingSelection } from "./types";
import type { CabanaSlot } from "~/types";

const text = (value: unknown) => (typeof value === "string" ? value.slice(0, 60) : "");
const count = (value: unknown) => (Number.isInteger(value) && (value as number) >= 0 && (value as number) <= 99 ? (value as number) : 0);

function dateKey(value: unknown): string {
  const date = parseDateKey(text(value));
  return date && toDateKey(date) === value ? value : "";
}

function addOns(value: unknown, kind: "day-pass" | "cabana", catalog: PricingCatalog): Record<string, number> {
  const given = value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    catalog.addOns
      .filter((a) => a.appliesTo.includes(kind) && Object.hasOwn(given, a.id))
      .map((a) => [a.id, Math.min(count(given[a.id]), a.maxQuantity)] as const)
      .filter(([, quantity]) => quantity > 0),
  );
}

export function parseSelection(input: unknown, catalog: PricingCatalog): BookingSelection | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const party = { adults: count(raw.adults), children: count(raw.children) };

  if (raw.kind === "day-pass") {
    return {
      kind: "day-pass",
      date: dateKey(raw.date),
      ticketTypeId: text(raw.ticketTypeId),
      ...party,
      infants: count(raw.infants),
      addOns: addOns(raw.addOns, "day-pass", catalog),
    };
  }
  if (raw.kind === "cabana") {
    if (typeof raw.slot !== "string" || !Object.hasOwn(CABANA_SLOT_LABEL, raw.slot)) return null;
    return {
      kind: "cabana",
      date: dateKey(raw.date),
      cabanaId: text(raw.cabanaId),
      slot: raw.slot as CabanaSlot,
      ...party,
      includePasses: raw.includePasses === true,
      addOns: addOns(raw.addOns, "cabana", catalog),
    };
  }
  if (raw.kind === "stay") {
    return {
      kind: "stay",
      checkIn: dateKey(raw.checkIn),
      checkOut: dateKey(raw.checkOut),
      roomId: text(raw.roomId),
      rooms: count(raw.rooms),
      ...party,
    };
  }
  return null;
}

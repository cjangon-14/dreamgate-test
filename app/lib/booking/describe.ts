import type { PricingCatalog } from "./pricing";
import type { BookingSelection } from "./types";
import { CABANA_SLOT_LABEL } from "./types";
import { daysBetween, formatDateKey } from "~/lib/dates";
import { pluralize } from "~/lib/format";

export function guestSummary(adults: number, children: number, infants = 0): string {
  const parts = [pluralize(adults, "adult")];
  if (children) parts.push(pluralize(children, "child", "children"));
  if (infants) parts.push(pluralize(infants, "infant"));
  return parts.join(", ");
}

/** Human title and facts for a selection, shared by the summary, review and booking pages. */
export function describeSelection(selection: BookingSelection, catalog: PricingCatalog) {
  if (selection.kind === "day-pass") {
    const ticket = catalog.ticketTypes.find((t) => t.id === selection.ticketTypeId);
    return {
      title: ticket?.name ?? "Day Pass",
      facts: [
        { label: "Visit date", value: formatDateKey(selection.date) },
        { label: "Hours", value: ticket?.hours ?? "—" },
        { label: "Guests", value: guestSummary(selection.adults, selection.children, selection.infants) },
      ],
    };
  }
  if (selection.kind === "cabana") {
    const cabana = catalog.cabanas.find((c) => c.id === selection.cabanaId);
    return {
      title: cabana?.name ?? "Cabana",
      facts: [
        { label: "Date", value: formatDateKey(selection.date) },
        { label: "Time", value: CABANA_SLOT_LABEL[selection.slot] },
        { label: "Guests", value: guestSummary(selection.adults, selection.children) },
        { label: "Park admission", value: selection.includePasses ? "Day passes included" : "Not included" },
      ],
    };
  }
  const room = catalog.rooms.find((r) => r.id === selection.roomId);
  const nights = daysBetween(selection.checkIn, selection.checkOut);
  return {
    title: room?.name ?? "Resort Stay",
    facts: [
      { label: "Check-in", value: formatDateKey(selection.checkIn) },
      { label: "Check-out", value: formatDateKey(selection.checkOut) },
      { label: "Length", value: nights > 0 ? pluralize(nights, "night") : "—" },
      { label: "Rooms", value: String(selection.rooms) },
      { label: "Guests", value: guestSummary(selection.adults, selection.children) },
    ],
  };
}

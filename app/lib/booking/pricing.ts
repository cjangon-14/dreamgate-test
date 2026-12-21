/**
 * Pure pricing engine. The same function runs in the booking UI (live summary)
 * and when a booking is created, so the stored total always matches what the
 * guest saw. All prices are VAT-inclusive sample prices in PHP.
 */
import type { AddOn, CabanaType, RoomType, TicketType } from "~/types";
import { daysBetween, isMidweek } from "~/lib/dates";
import { formatPHP, pluralize } from "~/lib/format";
import type {
  BookingSelection,
  CabanaSelection,
  DayPassSelection,
  Quote,
  QuoteLine,
  StaySelection,
} from "./types";
import { CABANA_SLOT_LABEL } from "./types";

export interface PricingCatalog {
  ticketTypes: TicketType[];
  addOns: AddOn[];
  cabanas: CabanaType[];
  rooms: RoomType[];
}

export const WEEKDAY_DISCOUNT = 0.15;
export const LONG_STAY_NIGHTS = 3;
export const LONG_STAY_DISCOUNT = 0.1;

function finalize(lines: QuoteLine[]): Quote {
  const subtotal = lines.filter((l) => l.type !== "discount").reduce((sum, l) => sum + l.amount, 0);
  const discount = lines.filter((l) => l.type === "discount").reduce((sum, l) => sum + l.amount, 0);
  return { lines, subtotal, discount, total: Math.max(0, subtotal - discount) };
}

function addOnLines(
  selected: Record<string, number>,
  catalog: AddOn[],
  guests: number,
): QuoteLine[] {
  return Object.entries(selected)
    .filter(([, qty]) => qty > 0)
    .flatMap(([id, qty]) => {
      const addOn = catalog.find((a) => a.id === id);
      if (!addOn) return [];
      const units = addOn.unit === "per guest" ? guests : qty;
      return [
        {
          label: addOn.name,
          detail: addOn.unit === "per guest" ? `${pluralize(guests, "guest")}` : `× ${qty}`,
          amount: addOn.price * units,
        },
      ];
    });
}

function quoteDayPass(sel: DayPassSelection, catalog: PricingCatalog): Quote {
  const ticket = catalog.ticketTypes.find((t) => t.id === sel.ticketTypeId);
  if (!ticket) return finalize([]);
  const lines: QuoteLine[] = [];
  if (sel.adults > 0) {
    lines.push({ label: `${ticket.name} · Adult`, detail: `${sel.adults} × ${formatPHP(ticket.adultPrice)}`, amount: sel.adults * ticket.adultPrice });
  }
  if (sel.children > 0) {
    lines.push({ label: `${ticket.name} · Child`, detail: `${sel.children} × ${formatPHP(ticket.childPrice)}`, amount: sel.children * ticket.childPrice });
  }
  if (sel.infants > 0) {
    lines.push({ label: "Under 3", detail: pluralize(sel.infants, "infant"), amount: 0, type: "included" });
  }
  const ticketTotal = lines.reduce((sum, l) => sum + l.amount, 0);
  if (sel.date && ticket.id !== "twilight" && isMidweek(sel.date) && ticketTotal > 0) {
    lines.push({ label: "Weekday Splash", detail: "15% off Mon–Thu visits", amount: Math.round(ticketTotal * WEEKDAY_DISCOUNT), type: "discount" });
  }
  lines.push(...addOnLines(sel.addOns, catalog.addOns, sel.adults + sel.children));
  return finalize(lines);
}

function quoteCabana(sel: CabanaSelection, catalog: PricingCatalog): Quote {
  const cabana = catalog.cabanas.find((c) => c.id === sel.cabanaId);
  if (!cabana) return finalize([]);
  const guests = sel.adults + sel.children;
  const lines: QuoteLine[] = [
    { label: cabana.name, detail: CABANA_SLOT_LABEL[sel.slot], amount: cabana.prices[sel.slot] },
  ];
  if (sel.includePasses) {
    const pass = catalog.ticketTypes.find((t) => t.id === "standard");
    if (pass) {
      if (sel.adults > 0) lines.push({ label: "Day Pass · Adult", detail: `${sel.adults} × ${formatPHP(pass.adultPrice)}`, amount: sel.adults * pass.adultPrice });
      if (sel.children > 0) lines.push({ label: "Day Pass · Child", detail: `${sel.children} × ${formatPHP(pass.childPrice)}`, amount: sel.children * pass.childPrice });
    }
  }
  if (cabana.hostIncluded) {
    lines.push({ label: "Dedicated cabana host", amount: 0, type: "included" });
  }
  lines.push(...addOnLines(sel.addOns, catalog.addOns, guests));
  return finalize(lines);
}

function quoteStay(sel: StaySelection, catalog: PricingCatalog): Quote {
  const room = catalog.rooms.find((r) => r.id === sel.roomId);
  const nights = daysBetween(sel.checkIn, sel.checkOut);
  if (!room || nights < 1) return finalize([]);
  const roomTotal = room.pricePerNight * nights * sel.rooms;
  const lines: QuoteLine[] = [
    {
      label: room.name,
      detail: `${pluralize(sel.rooms, "room")} × ${pluralize(nights, "night")} × ${formatPHP(room.pricePerNight)}`,
      amount: roomTotal,
    },
    { label: "Waterpark access", detail: "Every day of your stay", amount: 0, type: "included" },
    { label: "Breakfast at Coral Kitchen", amount: 0, type: "included" },
  ];
  if (nights >= LONG_STAY_NIGHTS) {
    lines.push({ label: "Stay a Little Longer", detail: "10% off 3+ nights", amount: Math.round(roomTotal * LONG_STAY_DISCOUNT), type: "discount" });
  }
  return finalize(lines);
}

export function quoteBooking(selection: BookingSelection, catalog: PricingCatalog): Quote {
  switch (selection.kind) {
    case "day-pass":
      return quoteDayPass(selection, catalog);
    case "cabana":
      return quoteCabana(selection, catalog);
    case "stay":
      return quoteStay(selection, catalog);
  }
}

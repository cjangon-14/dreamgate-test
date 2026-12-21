import type { BookingCatalog } from "~/api/resort";
import { addDays, isDateKey } from "~/lib/dates";
import type {
  BookingKind,
  CabanaSelection,
  DayPassSelection,
  StaySelection,
} from "~/lib/booking/types";
import type { CabanaSlot } from "~/types";

export interface Selections {
  "day-pass": DayPassSelection;
  cabana: CabanaSelection;
  stay: StaySelection;
}

const KINDS: BookingKind[] = ["day-pass", "cabana", "stay"];
const SLOTS: CabanaSlot[] = ["morning", "afternoon", "full-day"];

function int(params: URLSearchParams, key: string, fallback: number, min: number, max: number) {
  const n = Number(params.get(key));
  return Number.isInteger(n) && params.has(key) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function kindFromParams(params: URLSearchParams): BookingKind {
  const type = params.get("type") as BookingKind;
  return KINDS.includes(type) ? type : "day-pass";
}

/** Build the initial state of all three flows from /booking search params (deep links, offers, quick booking). */
export function selectionsFromParams(params: URLSearchParams, catalog: BookingCatalog): Selections {
  const date = isDateKey(params.get("date")) ? params.get("date")! : "";
  const adults = int(params, "adults", 2, 1, 10);
  const children = int(params, "children", 0, 0, 8);

  const ticket = params.get("ticket");
  const cabana = params.get("cabana");
  const slot = params.get("slot") as CabanaSlot;
  const room = params.get("room");

  const checkIn = isDateKey(params.get("checkIn")) ? params.get("checkIn")! : "";
  let checkOut = isDateKey(params.get("checkOut")) ? params.get("checkOut")! : "";
  const nights = int(params, "nights", 0, 0, 14);
  if (checkIn && !checkOut && nights) checkOut = addDays(checkIn, nights);

  const roomId = catalog.rooms.some((r) => r.id === room) ? room! : catalog.rooms[0]?.id ?? "";
  const roomDef = catalog.rooms.find((r) => r.id === roomId);
  const rooms = roomDef ? Math.max(1, Math.ceil((adults + children) / roomDef.maxGuests), Math.ceil(adults / roomDef.maxAdults)) : 1;

  return {
    "day-pass": {
      kind: "day-pass",
      date,
      ticketTypeId: catalog.ticketTypes.some((t) => t.id === ticket) ? ticket! : catalog.ticketTypes.find((t) => t.popular)?.id ?? catalog.ticketTypes[0]?.id ?? "",
      adults,
      children,
      infants: 0,
      addOns: {},
    },
    cabana: {
      kind: "cabana",
      date,
      cabanaId: catalog.cabanas.some((c) => c.id === cabana) ? cabana! : catalog.cabanas[0]?.id ?? "",
      slot: SLOTS.includes(slot) ? slot : "full-day",
      adults,
      children,
      includePasses: true,
      addOns: {},
    },
    stay: {
      kind: "stay",
      checkIn,
      checkOut,
      roomId,
      rooms: Math.min(rooms, 4),
      adults,
      children,
    },
  };
}

/**
 * Resort catalogue API.
 *
 * When VITE_RESORT_API_URL is set (e.g. http://localhost:3005 while running
 * `npm run server`), data is read from json-server (db.json). Otherwise — and
 * whenever the server cannot be reached — the bundled sample catalogue in
 * app/data/resort.ts is used, so the site works as a static deployment.
 */
import * as local from "~/data/resort";
import type {
  AddOn,
  CabanaType,
  DiningVenue,
  Experience,
  FaqItem,
  Offer,
  RoomType,
  TicketType,
  WaterAttraction,
} from "~/types";

const API_URL: string | undefined = import.meta.env.VITE_RESORT_API_URL;

async function fromApi<T>(collection: string, fallback: T): Promise<T> {
  if (!API_URL) return fallback;
  try {
    const res = await fetch(`${API_URL.replace(/\/$/, "")}/${collection}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.warn(`[resort api] ${collection}: falling back to local sample data`, error);
    }
    return fallback;
  }
}

export const getAttractions = () => fromApi<WaterAttraction[]>("attractions", local.attractions);
export const getRooms = () => fromApi<RoomType[]>("rooms", local.rooms);
export const getCabanas = () => fromApi<CabanaType[]>("cabanas", local.cabanas);
export const getTicketTypes = () => fromApi<TicketType[]>("ticketTypes", local.ticketTypes);
export const getAddOns = () => fromApi<AddOn[]>("addOns", local.addOns);
export const getExperiences = () => fromApi<Experience[]>("experiences", local.experiences);
export const getDiningVenues = () => fromApi<DiningVenue[]>("dining", local.diningVenues);
export const getOffers = () => fromApi<Offer[]>("offers", local.offers);
export const getFaqs = () => fromApi<FaqItem[]>("faqs", local.faqs);

export async function getRoomById(id: string) {
  return (await getRooms()).find((room) => room.id === id);
}

/** Everything the booking flow needs, loaded in one go. */
export async function getBookingCatalog() {
  const [ticketTypes, addOns, cabanas, rooms] = await Promise.all([
    getTicketTypes(),
    getAddOns(),
    getCabanas(),
    getRooms(),
  ]);
  return { ticketTypes, addOns, cabanas, rooms };
}

export type BookingCatalog = Awaited<ReturnType<typeof getBookingCatalog>>;

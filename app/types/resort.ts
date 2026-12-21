/**
 * Domain types for the Dream Gate waterpark resort catalogue.
 * All catalogue content lives in app/data/resort and is served through app/api/resort.
 */

export interface Photo {
  /** Unsplash photo id (the part after `photo-`). */
  id: string;
  alt: string;
}

export type AttractionCategory =
  | "thrill"
  | "family"
  | "kids"
  | "relaxation"
  | "pools";

export type OperatingStatus = "open" | "opens-later" | "maintenance";

export interface WaterAttraction {
  id: string;
  name: string;
  category: AttractionCategory;
  tagline: string;
  description: string;
  photo: Photo;
  /** Minimum rider height in centimetres, if any. */
  minHeightCm?: number;
  /** Minimum age in years, if any. */
  minAge?: number;
  /** e.g. "Under 107 cm must ride with an adult" */
  supervision?: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  status: OperatingStatus;
  statusNote?: string;
  safety: string[];
  featured?: boolean;
  accent: string;
}

export interface RoomType {
  id: string;
  name: string;
  summary: string;
  description: string;
  photos: Photo[];
  sizeSqm: number;
  maxGuests: number;
  maxAdults: number;
  beds: string;
  view: string;
  amenities: string[];
  pricePerNight: number;
  /** Rooms of this type in the (sample) inventory. */
  inventory: number;
  featured?: boolean;
}

export type CabanaSlot = "morning" | "afternoon" | "full-day";

export interface CabanaType {
  id: string;
  name: string;
  location: string;
  description: string;
  photo: Photo;
  maxGuests: number;
  inclusions: string[];
  prices: Record<CabanaSlot, number>;
  inventory: number;
  hostIncluded?: boolean;
}

export interface TicketType {
  id: string;
  name: string;
  description: string;
  hours: string;
  adultPrice: number;
  childPrice: number;
  perks: string[];
  popular?: boolean;
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: "per item" | "per guest" | "per booking";
  appliesTo: Array<"day-pass" | "cabana">;
  maxQuantity: number;
}

export interface Experience {
  id: string;
  name: string;
  kind: "cabana" | "lounge" | "spa" | "family" | "wellness";
  summary: string;
  description: string;
  photo: Photo;
  details: string[];
  cta?: { label: string; to: string };
}

export interface DiningVenue {
  id: string;
  name: string;
  style: string;
  description: string;
  photo: Photo;
  hours: string;
  location: string;
  priceLevel: 1 | 2 | 3;
  highlights: string[];
  familyFriendly: boolean;
}

export type OfferKind = "day-pass" | "cabana" | "stay";

export interface Offer {
  id: string;
  title: string;
  kind: OfferKind;
  summary: string;
  terms: string[];
  photo: Photo;
  badge: string;
  /** Search params passed to /booking to pre-fill the flow. */
  bookingParams: Record<string, string>;
  /** Short description of the automatic discount, when the pricing engine applies one. */
  automaticRule?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ResortInfo {
  name: string;
  tagline: string;
  addressLines: string[];
  phone: string;
  email: string;
  parkHours: string;
  checkIn: string;
  checkOut: string;
}

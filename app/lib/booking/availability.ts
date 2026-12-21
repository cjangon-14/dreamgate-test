/**
 * SAMPLE availability.
 *
 * There is no live inventory system, so availability is simulated with a
 * deterministic hash of the product and date: the same date always shows the
 * same result, weekends are busier, and a few dates sell out. Replace these
 * functions with real inventory calls when a backend exists.
 */
import type { CabanaSlot, CabanaType, RoomType } from "~/types";
import { addDays, daysBetween, isWeekend } from "~/lib/dates";

function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function remaining(inventory: number, key: string, date: string): number {
  const load = 0.35 + hash(`${key}:${date}`) * 0.55 + (isWeekend(date) ? 0.15 : 0);
  return Math.max(0, Math.round(inventory * (1 - Math.min(load, 1))));
}

export function cabanaRemaining(cabana: CabanaType, date: string, slot: CabanaSlot): number {
  if (!date) return cabana.inventory;
  if (slot === "full-day") {
    return Math.min(
      remaining(cabana.inventory, `${cabana.id}:morning`, date),
      remaining(cabana.inventory, `${cabana.id}:afternoon`, date),
    );
  }
  return remaining(cabana.inventory, `${cabana.id}:${slot}`, date);
}

export function roomRemaining(room: RoomType, checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return room.inventory;
  const nights = Math.max(1, daysBetween(checkIn, checkOut));
  let min = room.inventory;
  for (let i = 0; i < nights; i++) {
    min = Math.min(min, remaining(room.inventory, room.id, addDays(checkIn, i)));
  }
  return min;
}

export type ParkDemand = "quiet" | "moderate" | "busy";

export function parkDemand(date: string): ParkDemand {
  if (!date) return "moderate";
  const score = hash(`park:${date}`) + (isWeekend(date) ? 0.5 : 0);
  return score > 1 ? "busy" : score > 0.55 ? "moderate" : "quiet";
}

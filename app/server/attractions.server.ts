/** Ride statuses set by staff. A change lasts for the rest of the resort day, then the catalogue's own status returns. */
import { attractions as catalogue } from "~/data/resort";
import type { OperatingStatus, WaterAttraction } from "~/types";
import { getDb } from "./db.server";
import { HttpError } from "./http.server";
import { resortToday } from "./resort-day.server";

/** Staff pick from this list. The demo is public, so nobody can post their own text to the site. */
export const STATUS_NOTES: Record<OperatingStatus, string[]> = {
  open: [],
  "opens-later": ["Opens at 11:00", "Sessions from 13:00", "Opens after a safety check"],
  maintenance: ["Scheduled maintenance today", "Closed for weather", "Closed for cleaning"],
};

interface LiveStatus {
  attraction_id: string;
  status: OperatingStatus;
  note: string | null;
}

const CACHE_MS = 10_000;
const WAIT_MS = 2_000;
let cached: { at: number; rows: LiveStatus[] } | undefined;

async function readStatuses(): Promise<LiveStatus[]> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.rows;
  const rows = await (await getDb()).query<LiveStatus>("select attraction_id, status, note from attraction_status where day = $1", [resortToday()]);
  cached = { at: Date.now(), rows };
  return rows;
}

const overlay = (attractions: WaterAttraction[], rows: LiveStatus[]) =>
  attractions.map((a) => {
    const live = rows.find((r) => r.attraction_id === a.id);
    return live ? { ...a, status: live.status, statusNote: live.note ?? undefined } : a;
  });

/** For public pages: if the database is missing, slow or down, the page still loads with the catalogue's statuses. */
export async function withLiveStatus(attractions: WaterAttraction[]): Promise<WaterAttraction[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const rows = await Promise.race([
      readStatuses(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out")), WAIT_MS);
      }),
    ]);
    return overlay(attractions, rows);
  } catch (error) {
    if (!(error instanceof HttpError)) console.warn("[attractions] using catalogue statuses:", error);
    return attractions;
  } finally {
    clearTimeout(timer);
  }
}

export async function listStaffAttractions() {
  cached = undefined;
  return overlay(catalogue, await readStatuses()).map(({ id, name, category, status, statusNote }) => ({
    id,
    name,
    category,
    status,
    note: statusNote ?? null,
  }));
}

export async function setAttractionStatus(id: string | undefined, body: Record<string, unknown>) {
  const attraction = catalogue.find((a) => a.id === id);
  if (!attraction) throw new HttpError(404, "Attraction not found.");
  if (typeof body.status !== "string" || !Object.hasOwn(STATUS_NOTES, body.status)) throw new HttpError(422, "Choose a status.");
  const status = body.status as OperatingStatus;
  const note = body.note ?? null;
  if (note !== null && !(typeof note === "string" && STATUS_NOTES[status].includes(note))) throw new HttpError(422, "Choose a note from the list.");

  await (await getDb()).query(
    `insert into attraction_status (attraction_id, day, status, note) values ($1, $2, $3, $4)
     on conflict (attraction_id) do update set day = $2, status = $3, note = $4, updated_at = now()`,
    [attraction.id, resortToday(), status, note],
  );
  cached = undefined;
  return { id: attraction.id, name: attraction.name, category: attraction.category, status, note };
}

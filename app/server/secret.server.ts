import { createHmac, timingSafeEqual } from "node:crypto";
import { HttpError } from "./http.server";

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (value && value.length >= 32) return value;
  if (import.meta.env.DEV) return "local development only, never used in production";
  throw new HttpError(503, "The shared demo isn't set up.");
}

/** Keyed hash. `purpose` keeps a value made for one use from being accepted for another. */
export function sign(purpose: string, value: string): string {
  return createHmac("sha256", secret()).update(`${purpose}:${value}`).digest("base64url");
}

export function matches(expected: string, given: unknown): boolean {
  if (typeof given !== "string") return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

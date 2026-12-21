/**
 * Date helpers. Booking dates are stored as local "YYYY-MM-DD" keys so a visit
 * date never shifts across time zones.
 */

const pad = (n: number) => String(n).padStart(2, "0");

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? "");
  if (!match) return undefined;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function isDateKey(key: string | null | undefined): key is string {
  return !!key && !!parseDateKey(key);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function addDays(key: string, days: number): string {
  const date = parseDateKey(key) ?? new Date();
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function daysBetween(fromKey: string, toKey: string): number {
  const from = parseDateKey(fromKey);
  const to = parseDateKey(toKey);
  if (!from || !to) return 0;
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

/** Monday–Thursday. */
export function isMidweek(key: string): boolean {
  const day = parseDateKey(key)?.getDay();
  return day !== undefined && day >= 1 && day <= 4;
}

export function isWeekend(key: string): boolean {
  const day = parseDateKey(key)?.getDay();
  return day === 0 || day === 6;
}

export function formatDateKey(
  key: string | undefined,
  options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" },
): string {
  const date = key ? parseDateKey(key) : undefined;
  return date ? date.toLocaleDateString("en-GB", options) : "—";
}

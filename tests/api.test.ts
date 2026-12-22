/** Drives the API routes against a real (in-memory) Postgres. */
import { describe, expect, test } from "vitest";
import { resortToday } from "~/server/resort-day.server";
import { withLiveStatus } from "~/server/attractions.server";
import { getDb } from "~/server/db.server";
import { attractions } from "~/data/resort";
import { addDays } from "~/lib/dates";
import * as bookings from "~/routes/api/bookings";
import * as lookup from "~/routes/api/booking-lookup";
import * as booking from "~/routes/api/booking";
import * as session from "~/routes/api/staff-session";
import * as staffBookings from "~/routes/api/staff-bookings";
import * as checkIn from "~/routes/api/staff-check-in";
import * as rides from "~/routes/api/staff-attractions";
import * as activity from "~/routes/api/staff-activity";

type Handler = (args: never) => Promise<Response>;
interface Options { method?: string; body?: unknown; params?: object; headers?: Record<string, string>; query?: string }

async function run(handler: unknown, { method = "GET", body, params = {}, headers = {}, query = "" }: Options = {}) {
  const request = new Request(`http://localhost/api${query}`, {
    method,
    headers: { ...(method === "GET" ? {} : { "x-dream-gate": "1" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await (handler as Handler)({ request, params, context: {} } as never);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { status: res.status, cookie: res.headers.get("set-cookie"), cache: res.headers.get("cache-control"), data: (await res.json()) as any };
}

const today = resortToday();
const EMAIL = "maria.santos@example.com";
const dayPass = (over: object = {}) => ({ kind: "day-pass", date: today, ticketTypeId: "standard", adults: 2, children: 1, infants: 0, addOns: {}, ...over });
const book = (selection: unknown = dayPass(), over: object = {}) =>
  run(bookings.action, { method: "POST", body: { selection, email: EMAIL, initials: "ms", ...over } });
const act = (code: string, key: string, body: object) =>
  run(booking.action, { method: "POST", params: { code }, headers: { "x-manage-key": key }, body });
async function login(username = "manager") {
  const res = await run(session.action, { method: "POST", body: { username, password: "tropical-demo" } });
  return { res, headers: { cookie: res.cookie!.split(";")[0] } };
}

describe("guest bookings", () => {
  test("the server prices the booking and keeps no contact details", async () => {
    const res = await book(dayPass({ total: 1, addOns: { locker: 1, nonsense: 5, __proto__: 1 } }), { total: 1, name: "Maria Santos", mobile: "+63 917 000 0000" });
    expect(res.status).toBe(201);
    expect(res.cache).toBe("no-store");
    const [row] = await (await getDb()).query<{ total: number; selection: { addOns: object } }>("select * from bookings where code = $1", [res.data.booking.code]);
    expect(row.total).toBeGreaterThan(1);
    expect(row.selection.addOns).toEqual({ locker: 1 });
    expect(JSON.stringify(row)).not.toMatch(/maria|santos|917/i);
  });

  test("invalid bookings are refused", async () => {
    for (const selection of [null, { kind: "yacht" }, dayPass({ date: "2020-01-01" }), dayPass({ date: "2027-02-31" }), dayPass({ adults: -1 }), dayPass({ adults: 1.5 }), dayPass({ ticketTypeId: "free" })]) {
      expect((await book(selection)).status, JSON.stringify(selection)).toBeGreaterThanOrEqual(400);
    }
    expect((await book(dayPass(), { email: "nope" })).status).toBe(422);
    expect((await book(dayPass(), { initials: "<b>" })).status).toBe(422);
  });

  test("a reference alone can't read or change a booking", async () => {
    const { data } = await book();
    const other = (await book()).data;
    const { code } = data.booking;
    for (const key of ["", "wrong", other.manageKey]) {
      expect((await run(booking.loader, { params: { code }, headers: { "x-manage-key": key } })).status).toBe(404);
      expect((await act(code, key, { action: "pay", method: "card" })).status).toBe(404);
    }
    expect((await run(booking.loader, { params: { code }, headers: { "x-manage-key": data.manageKey } })).data.booking.status).toBe(0);
  });

  test("lookup needs the matching email", async () => {
    const { data } = await book();
    const find = (email: string) => run(lookup.action, { method: "POST", body: { code: data.booking.code.toLowerCase(), email } });
    expect((await find("someone@example.com")).status).toBe(404);
    expect((await find(` ${EMAIL.toUpperCase()} `)).data.manageKey).toBe(data.manageKey);
  });

  test("a booking can be cancelled inside the window, but not on the day", async () => {
    const later = (await book(dayPass({ date: addDays(today, 10) }))).data;
    expect((await act(later.booking.code, later.manageKey, { action: "cancel" })).data.booking.status).toBe(2);
    expect((await act(later.booking.code, later.manageKey, { action: "pay", method: "card" })).status).toBe(409);
    const sameDay = (await book()).data;
    expect((await act(sameDay.booking.code, sameDay.manageKey, { action: "cancel" })).status).toBe(409);
  });

  test("writes need the custom header", async () => {
    const res = await run(bookings.action, { method: "POST", headers: { "x-dream-gate": "" }, body: { selection: dayPass(), email: EMAIL, initials: "MS" } });
    expect(res.status).toBe(403);
  });
});

describe("staff", () => {
  test("every staff route needs a valid session", async () => {
    const { headers } = await login();
    const [payload, signature] = headers.cookie.replace("dg_staff=", "").split(".");
    const expired = Buffer.from(JSON.stringify({ role: "manager", expiresAt: Date.now() + 1e9 })).toString("base64url");
    for (const cookie of ["", `dg_staff=${payload}`, `dg_staff=${payload}.x${signature.slice(1)}x`, `dg_staff=${expired}.${signature}`]) {
      for (const [handler, options] of [
        [staffBookings.loader, {}],
        [rides.loader, {}],
        [activity.loader, {}],
        [checkIn.action, { method: "POST", params: { code: "X" }, body: { checkedIn: true } }],
        [rides.action, { method: "PUT", params: { id: "riptide-drop" }, body: { status: "open" } }],
      ] as Array<[unknown, Options]>) {
        expect((await run(handler, { ...options, headers: { cookie } })).status).toBe(401);
      }
    }
  });

  test("sign-in checks the password on the server and sets a protected cookie", async () => {
    for (const body of [{ username: "manager", password: "wrong" }, { username: "nobody", password: "tropical-demo" }, {}]) {
      const res = await run(session.action, { method: "POST", body });
      expect([res.status, res.cookie]).toEqual([401, null]);
    }
    const { res, headers } = await login();
    expect(res.cookie).toMatch(/HttpOnly; SameSite=Lax/);
    expect(JSON.stringify(res.data)).not.toMatch(/password|hash/);
    expect((await run(session.loader, { headers })).data.session.role).toBe("manager");
    expect((await run(session.action, { method: "DELETE", headers, body: {} })).cookie).toMatch(/Max-Age=0/);
  });

  test("a booking reaches staff, and checking in reaches the guest", async () => {
    const { data } = await book();
    const { code } = data.booking;
    const { headers } = await login("gate");
    const check = (checkedIn: boolean) => run(checkIn.action, { method: "POST", params: { code }, headers, body: { checkedIn } });

    const list = await run(staffBookings.loader, { headers });
    const row = list.data.bookings.find((b: { code: string }) => b.code === code);
    expect(row).toMatchObject({ guest: "MS", partySize: 3, status: 0 });
    expect(JSON.stringify(list.data)).not.toMatch(/hash|manage|maria/i);
    expect(list.data.bookings.filter((b: { sample: boolean }) => b.sample)).toHaveLength(5);

    expect((await check(true)).status, "unpaid").toBe(409);
    await act(code, data.manageKey, { action: "pay", method: "card" });
    expect((await check(true)).status).toBe(200);
    expect((await check(true)).status, "twice").toBe(409);
    const mine = await run(booking.loader, { params: { code }, headers: { "x-manage-key": data.manageKey } });
    expect(mine.data.booking.checkedInAt).toBeTruthy();
    expect((await run(activity.loader, { headers })).data.activity[0]).toMatchObject({ username: "gate", subject: code });
    expect((await check(false)).data.booking.checkedInAt).toBeNull();
  });

  test("two hosts can't both check in the same guest", async () => {
    const { data } = await book();
    await act(data.booking.code, data.manageKey, { action: "pay", method: "card" });
    const { headers } = await login();
    const go = () => run(checkIn.action, { method: "POST", params: { code: data.booking.code }, headers, body: { checkedIn: true } });
    expect((await Promise.all([go(), go()])).map((r) => r.status).sort()).toEqual([200, 409]);
  });

  test("only managers change rides, only to listed values, and the public site follows", async () => {
    const set = (headers: Record<string, string>, body: object, id = "riptide-drop") => run(rides.action, { method: "PUT", params: { id }, headers, body });
    const closed = { status: "maintenance", note: "Closed for weather" };
    expect((await set((await login("gate")).headers, closed)).status).toBe(403);
    const { headers } = await login();
    expect((await set(headers, { status: "maintenance", note: "Anything I like" })).status).toBe(422);
    expect((await set(headers, { status: "constructor" })).status).toBe(422);
    expect((await set(headers, closed, "nope")).status).toBe(404);
    expect((await set(headers, closed)).status).toBe(200);
    expect((await withLiveStatus(attractions)).find((a) => a.id === "riptide-drop")).toMatchObject({ status: "maintenance", statusNote: "Closed for weather" });
    await (await getDb()).query("update attraction_status set day = '2020-01-01'");
    await run(rides.loader, { headers });
    expect((await withLiveStatus(attractions)).find((a) => a.id === "riptide-drop")!.status, "resets the next day").toBe("open");
  });
});

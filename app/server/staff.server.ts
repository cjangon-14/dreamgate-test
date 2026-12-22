/**
 * Staff sign-in. Passwords are checked here, never in the browser, and the
 * signed cookie can't be read or altered by page scripts.
 *
 * The two accounts below are deliberately public (see the README) so visitors
 * can try the staff console. They can only check in demo bookings and change
 * ride statuses, and never see contact details.
 */
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { getDb } from "./db.server";
import { HttpError } from "./http.server";
import { matches, sign } from "./secret.server";

export type StaffRole = "manager" | "gate";
export interface StaffSession {
  username: string;
  name: string;
  role: StaffRole;
  expiresAt: number;
}

const DEMO_ACCOUNTS = [
  { username: "manager", name: "Demo Manager", role: "manager", password: "tropical-demo" },
  { username: "gate", name: "Demo Gate Host", role: "gate", password: "tropical-demo" },
] as const;

const COOKIE = "dg_staff";
const HOURS = 8;
const derive = promisify(scrypt) as (password: string, salt: string, length: number) => Promise<Buffer>;

export async function hashPassword(password: string, salt = randomBytes(16).toString("base64url")): Promise<string> {
  return `${salt}.${(await derive(password, salt, 32)).toString("base64url")}`;
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  return matches(stored, await hashPassword(password, stored.split(".")[0]));
}

async function findAccount(username: string) {
  const db = await getDb();
  const find = () =>
    db.query<{ username: string; display_name: string; role: StaffRole; password_hash: string }>(
      "select * from staff_accounts where username = $1",
      [username],
    );
  let [account] = await find();
  const demo = DEMO_ACCOUNTS.find((a) => a.username === username);
  if (!account && demo) {
    await db.query(
      "insert into staff_accounts (username, display_name, role, password_hash) values ($1, $2, $3, $4) on conflict (username) do nothing",
      [demo.username, demo.name, demo.role, await hashPassword(demo.password)],
    );
    [account] = await find();
  }
  return account;
}

function cookie(value: string, maxAge: number): string {
  const secure = import.meta.env.DEV ? "" : "; Secure";
  return `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export async function signIn(body: Record<string, unknown>): Promise<{ session: StaffSession; cookie: string }> {
  const username = typeof body.username === "string" ? body.username.trim().toLowerCase().slice(0, 60) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const account = username ? await findAccount(username) : undefined;
  // Unknown usernames do the same work, so timing doesn't reveal which exist.
  const valid = await verifyPassword(password, account?.password_hash ?? "none.none");
  if (!account || !valid) throw new HttpError(401, "That username and password don't match.");

  const session: StaffSession = {
    username: account.username,
    name: account.display_name,
    role: account.role,
    expiresAt: Date.now() + HOURS * 3_600_000,
  };
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return { session, cookie: cookie(`${payload}.${sign("staff-session", payload)}`, HOURS * 3600) };
}

export const signOutCookie = () => cookie("", 0);

export function getStaff(request: Request): StaffSession | null {
  const raw = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1);
  const [payload, signature] = raw?.split(".") ?? [];
  if (!payload || !matches(sign("staff-session", payload), signature)) return null;
  const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as StaffSession;
  return session.expiresAt > Date.now() ? session : null;
}

export function requireStaff(request: Request, role?: StaffRole): StaffSession {
  const session = getStaff(request);
  if (!session) throw new HttpError(401, "Sign in to continue.");
  if (role && session.role !== role) throw new HttpError(403, "Your account can't do that.");
  return session;
}

export async function recordActivity(staff: StaffSession, action: string, subject: string) {
  await (await getDb()).query("insert into staff_activity (username, action, subject) values ($1, $2, $3)", [staff.username, action, subject]);
}

export async function listActivity() {
  const db = await getDb();
  await db.query("delete from staff_activity where created_at < now() - interval '7 days'");
  const rows = await db.query<{ id: number | string; username: string; action: string; subject: string; created_at: Date | string }>(
    "select * from staff_activity order by id desc limit 50",
  );
  return rows.map((r) => ({ id: String(r.id), username: r.username, action: r.action, subject: r.subject, at: new Date(r.created_at).toISOString() }));
}

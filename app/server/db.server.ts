/**
 * Database access. Production uses Neon Postgres over HTTP (DATABASE_URL);
 * local development and tests use PGlite, a Postgres that runs inside Node, so
 * no account or server is needed. Every statement here runs on both.
 */
import { neon } from "@neondatabase/serverless";
import { HttpError } from "./http.server";

export interface Db {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

/** Dates are stored as "YYYY-MM-DD" text, like the rest of the app, so they never shift across time zones. */
const SCHEMA = [
  `create table if not exists bookings (
    code text primary key,
    source text not null check (source in ('guest', 'sample')),
    kind text not null,
    start_date text not null,
    end_date text not null,
    selection jsonb not null,
    initials text not null,
    email_hash text not null,
    total integer not null,
    status smallint not null default 0 check (status in (0, 1, 2)),
    payment_method text,
    reference_no text,
    created_at timestamptz not null default now(),
    cancelled_at timestamptz,
    checked_in_at timestamptz
  )`,
  `create index if not exists bookings_dates on bookings (start_date, end_date)`,
  `create table if not exists attraction_status (
    attraction_id text primary key,
    day text not null,
    status text not null,
    note text,
    updated_at timestamptz not null default now()
  )`,
  `create table if not exists staff_accounts (
    username text primary key,
    display_name text not null,
    role text not null check (role in ('manager', 'gate')),
    password_hash text not null
  )`,
  `create table if not exists staff_activity (
    id bigint generated always as identity primary key,
    username text not null,
    action text not null,
    subject text not null,
    created_at timestamptz not null default now()
  )`,
];

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  let db: Db;
  if (url) {
    const sql = neon(url);
    db = { query: async <T>(text: string, params: unknown[] = []) => (await sql.query(text, params)) as T[] };
  } else if (import.meta.env.DEV) {
    // Dropped from production builds, so PGlite is never deployed.
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = process.env.PGLITE_DIR ?? ".data/pglite";
    if (!dir.startsWith("memory:")) {
      const { mkdirSync } = await import("node:fs");
      mkdirSync(dir, { recursive: true });
    }
    const lite = await PGlite.create(dir);
    db = { query: async <T>(text: string, params: unknown[] = []) => (await lite.query<T>(text, params)).rows };
  } else {
    throw new HttpError(503, "The shared demo database isn't set up.");
  }
  for (const statement of SCHEMA) await db.query(statement);
  return db;
}

// Kept on globalThis so dev-server reloads reuse one connection.
const store = globalThis as typeof globalThis & { __dreamGateDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  store.__dreamGateDb ??= connect().catch((error) => {
    store.__dreamGateDb = undefined; // try again on the next request
    throw error;
  });
  return store.__dreamGateDb;
}

/**
 * Regenerates db.json (json-server) from the sample catalogue in app/data/resort.ts.
 * Run with: npm run db:seed   (Node 22.18+ runs TypeScript directly)
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  addOns,
  attractions,
  cabanas,
  diningVenues,
  experiences,
  faqs,
  offers,
  resortInfo,
  rooms,
  ticketTypes,
} from "../app/data/resort.ts";

const db = {
  $schema: "./node_modules/json-server/schema.json",
  resort: resortInfo,
  attractions,
  rooms,
  cabanas,
  ticketTypes,
  addOns,
  experiences,
  dining: diningVenues,
  offers,
  faqs,
  // Bookings are created in the browser (localStorage) by the demo app; this
  // collection is available for anyone wiring the booking API to json-server.
  bookings: [],
};

const target = fileURLToPath(new URL("../db.json", import.meta.url));
writeFileSync(target, `${JSON.stringify(db, null, 2)}\n`);
console.log(`Wrote ${target}`);

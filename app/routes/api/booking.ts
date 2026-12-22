import type { Route } from "./+types/booking";
import { changeSharedBooking, getSharedBooking } from "~/server/bookings.server";
import { api, json, readWrite } from "~/server/http.server";

/** Goes in a header so it never ends up in logs or browser history. */
const manageKey = (request: Request) => request.headers.get("x-manage-key");

export const loader = ({ request, params }: Route.LoaderArgs) =>
  api(async () => json({ booking: await getSharedBooking(params.code, manageKey(request)) }));

/** `{ action: "pay", method }` or `{ action: "cancel" }` */
export const action = ({ request, params }: Route.ActionArgs) =>
  api(async () => json({ booking: await changeSharedBooking(params.code, manageKey(request), await readWrite(request)) }));

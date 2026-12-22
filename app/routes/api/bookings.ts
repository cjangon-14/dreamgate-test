import type { Route } from "./+types/bookings";
import { createSharedBooking } from "~/server/bookings.server";
import { api, json, readWrite } from "~/server/http.server";

export const action = ({ request }: Route.ActionArgs) =>
  api(async () => json(await createSharedBooking(await readWrite(request)), { status: 201 }));

import type { Route } from "./+types/booking-lookup";
import { lookupSharedBooking } from "~/server/bookings.server";
import { api, json, readWrite } from "~/server/http.server";

export const action = ({ request }: Route.ActionArgs) => api(async () => json(await lookupSharedBooking(await readWrite(request))));

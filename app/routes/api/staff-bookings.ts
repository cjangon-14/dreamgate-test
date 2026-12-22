import type { Route } from "./+types/staff-bookings";
import { listStaffBookings } from "~/server/bookings.server";
import { api, json } from "~/server/http.server";
import { requireStaff } from "~/server/staff.server";

/** `?date=YYYY-MM-DD`, or today at the resort. */
export const loader = ({ request }: Route.LoaderArgs) =>
  api(async () => {
    requireStaff(request);
    return json(await listStaffBookings(new URL(request.url).searchParams.get("date")));
  });

import type { Route } from "./+types/staff-check-in";
import { setCheckedIn } from "~/server/bookings.server";
import { HttpError, api, json, readWrite } from "~/server/http.server";
import { recordActivity, requireStaff } from "~/server/staff.server";

/** `{ checkedIn: true }`, or false to undo a mistake. */
export const action = ({ request, params }: Route.ActionArgs) =>
  api(async () => {
    const staff = requireStaff(request);
    const { checkedIn } = await readWrite(request);
    if (typeof checkedIn !== "boolean") throw new HttpError(400, "Say whether the guest is checked in.");
    const booking = await setCheckedIn(params.code, checkedIn);
    await recordActivity(staff, checkedIn ? "checked in" : "undid check-in for", booking.code);
    return json({ booking });
  });

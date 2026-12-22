import type { Route } from "./+types/staff-attractions";
import { STATUS_NOTES, listStaffAttractions, setAttractionStatus } from "~/server/attractions.server";
import { api, json, readWrite } from "~/server/http.server";
import { recordActivity, requireStaff } from "~/server/staff.server";

export const loader = ({ request }: Route.LoaderArgs) =>
  api(async () => {
    requireStaff(request);
    return json({ attractions: await listStaffAttractions(), notes: STATUS_NOTES });
  });

/** `{ status, note }`. Managers only. */
export const action = ({ request, params }: Route.ActionArgs) =>
  api(async () => {
    const staff = requireStaff(request, "manager");
    const attraction = await setAttractionStatus(params.id, await readWrite(request, "PUT"));
    await recordActivity(staff, `set to ${attraction.status}`, attraction.name);
    return json({ attraction });
  });

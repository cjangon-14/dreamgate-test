import type { Route } from "./+types/staff-activity";
import { api, json } from "~/server/http.server";
import { listActivity, requireStaff } from "~/server/staff.server";

export const loader = ({ request }: Route.LoaderArgs) =>
  api(async () => {
    requireStaff(request);
    return json({ activity: await listActivity() });
  });

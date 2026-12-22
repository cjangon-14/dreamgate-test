import type { Route } from "./+types/staff-session";
import { api, json, readWrite } from "~/server/http.server";
import { getStaff, signIn, signOutCookie } from "~/server/staff.server";

export const loader = ({ request }: Route.LoaderArgs) => api(async () => json({ session: getStaff(request) }));

/** POST signs in, DELETE signs out. */
export const action = ({ request }: Route.ActionArgs) =>
  api(async () => {
    if (request.method === "DELETE") {
      await readWrite(request, "DELETE");
      return json({ session: null }, { headers: { "set-cookie": signOutCookie() } });
    }
    const { session, cookie } = await signIn(await readWrite(request));
    return json({ session }, { headers: { "set-cookie": cookie } });
  });

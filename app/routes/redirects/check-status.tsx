import { redirect } from "react-router";
import type { Route } from "./+types/check-status";

/** The old /check-status?booking=CODE page now lives at /my-bookings/CODE. */
export function loader({ request }: Route.LoaderArgs) {
  const code = new URL(request.url).searchParams.get("booking");
  return redirect(code ? `/my-bookings/${encodeURIComponent(code)}` : "/my-bookings", 301);
}

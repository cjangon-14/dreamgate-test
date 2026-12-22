import { type RouteConfig, index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  layout("routes/layout.tsx", [
    index("routes/home.tsx"),
    route("waterpark", "routes/waterpark.tsx"),
    route("accommodations", "routes/accommodations.tsx"),
    route("experiences", "routes/experiences.tsx"),
    route("dining", "routes/dining.tsx"),
    route("offers", "routes/offers.tsx"),
    route("booking", "routes/booking.tsx"),
    route("checkout", "routes/checkout.tsx"),
    route("my-bookings", "routes/my-bookings.tsx"),
    route("my-bookings/:code", "routes/booking-detail.tsx"),
  ]),
  ...prefix("api", [
    route("bookings", "routes/api/bookings.ts"),
    route("bookings/lookup", "routes/api/booking-lookup.ts"),
    route("bookings/:code", "routes/api/booking.ts"),
    route("staff/session", "routes/api/staff-session.ts"),
    route("staff/bookings", "routes/api/staff-bookings.ts"),
    route("staff/bookings/:code", "routes/api/staff-check-in.ts"),
    route("staff/attractions/:id?", "routes/api/staff-attractions.ts"),
    route("staff/activity", "routes/api/staff-activity.ts"),
  ]),
  // Legacy URLs from the theme-park version of the site.
  route("attractions", "routes/redirects/attractions.tsx"),
  route("about", "routes/redirects/about.tsx"),
  route("check-status", "routes/redirects/check-status.tsx"),
] satisfies RouteConfig;

import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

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
  // Legacy URLs from the theme-park version of the site.
  route("attractions", "routes/redirects/attractions.tsx"),
  route("about", "routes/redirects/about.tsx"),
  route("check-status", "routes/redirects/check-status.tsx"),
] satisfies RouteConfig;

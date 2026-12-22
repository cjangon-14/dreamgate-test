# Mock bookings

Bookings are stored in the browser's **localStorage**, so the site works without a backend. No payment is taken. When the shared demo database is available, each booking is also saved there without contact details; see the README.

## Storage

| Key | Contents |
| --- | --- |
| `dreamGateResortBookings:v2` | All bookings (device-made and sample) |
| `dreamGateGuestProfile` | Optional saved guest details ("Remember me") |

Delete these keys in DevTools to reset. The store code is in [app/data/bookings.ts](app/data/bookings.ts).

## Booking lifecycle

| Status | Meaning |
| --- | --- |
| 0 | Awaiting payment (created, demo checkout not completed) |
| 1 | Confirmed (paid in the demo, or set to pay at the resort) |
| 2 | Cancelled |
| 3 | Completed (a confirmed booking whose date has passed; derived, not stored) |

Totals are always recomputed by the pricing engine ([app/lib/booking/pricing.ts](app/lib/booking/pricing.ts)) from the selection, never trusted from the form.

Cancellation is allowed up to **72 hours** before a stay and **48 hours** before a day pass or cabana.

## Sample bookings

Two samples are seeded on first visit. They don't appear in the My Bookings list (that list only shows bookings made on this device), but you can look them up:

| Reference | Email | What |
| --- | --- | --- |
| `DG-SAMPLE-STAY` | `guest@dreamgate.example` | Confirmed Family Suite stay |
| `DG-SAMPLE-DAY` | `guest@dreamgate.example` | Day pass |

Old `/check-status?booking=CODE` links redirect to `/my-bookings/CODE`.

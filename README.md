# Dream Gate Waterpark & Resort

A booking site for a **fictional** tropical waterpark resort, built with React Router 7. Guests can browse the waterpark, rooms, cabanas, dining and offers, then book day passes, cabanas and resort stays, and manage those bookings afterwards.

> **Everything here is sample data.** The resort, its attractions, prices, availability and offers are invented for demonstration. No payment is ever taken: checkout is a clearly labelled demo.

## Features

- **Pages**: Home, Waterpark (attractions filterable by category, with height/age rules, operating status and safety notes), Accommodations (room comparison), Experiences (cabanas and more), Dining, Offers, and My Bookings.
- **Booking flow** (`/booking`) with three steps: plans, guest details and review.
  - Day passes: date, ticket type, adults/children/infants, add-ons.
  - Cabanas: date, half or full day, cabana type, guests, optional passes and extras.
  - Resort stays: check-in/out range, room type, number of rooms, guests, with live sample availability.
  - Validation on every field, a running price summary, and automatic discounts (Weekday Splash 15% Mon–Thu; 10% off stays of 3+ nights).
- **Demo checkout** (`/checkout`): pick card, e-wallet or pay at resort. No card details are collected.
- **My Bookings**: upcoming, past and cancelled lists, lookup by reference and email, booking detail with a status timeline, cancellation within the policy window, printing, and a saved guest profile.
- Responsive from phone to desktop, keyboard accessible, and it respects `prefers-reduced-motion`.

## Tech stack

React 19 · React Router 7 (SSR) · TypeScript · Tailwind CSS v4 · Vite · Framer Motion · Radix UI · json-server

## Getting started

```bash
npm install
npm run dev          # http://localhost:5173
```

The app works on its own: catalogue data comes from `app/data/resort.ts`, and bookings are stored in the browser's localStorage.

### Optional: serve the catalogue from json-server

```bash
npm run db:seed      # regenerate db.json from app/data/resort.ts
npm run server       # json-server on http://localhost:3005
```

Then start the app with `VITE_RESORT_API_URL=http://localhost:3005`. If the API can't be reached, the app falls back to the local data.

### Sample bookings

On the My Bookings page, use **Try a sample booking**, or look up `DG-SAMPLE-STAY` with the email `guest@dreamgate.example`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR |
| `npm run build` | Production build into `build/` |
| `npm run start` | Serve the production build |
| `npm run typecheck` | Route typegen + `tsc` |
| `npm run server` | json-server on port 3005 |
| `npm run db:seed` | Rebuild `db.json` from the sample catalogue |

## Project structure

```
app/
├── api/              # Data access: resort catalogue (API or local) + bookings
├── components/
│   ├── booking/      # Booking flow steps, summary, booking records
│   ├── common/       # Header, Footer
│   ├── home/         # Homepage sections and quick booking
│   ├── resort/       # Shared primitives (photos, headings, date fields, logo)
│   └── ui/           # Radix/shadcn base components
├── data/             # resort.ts (sample catalogue), bookings.ts (localStorage store)
├── lib/
│   ├── booking/      # Pricing, validation, availability, descriptions
│   ├── dates.ts, format.ts, profile.ts
├── routes/           # Pages (+ redirects for old /attractions, /about, /check-status URLs)
└── types/
scripts/seed-db.ts    # Writes db.json
```

## Photography

Photos are hotlinked from Unsplash (`images.unsplash.com`) and are used to illustrate a fictional venue.

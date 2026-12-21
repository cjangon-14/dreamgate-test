import { Link } from "react-router";
import { BedDouble, Check, Eye, Maximize2, Sparkles, Users } from "lucide-react";
import type { Route } from "./+types/accommodations";
import { getRooms } from "~/api/resort";
import { resortInfo } from "~/data/resort";
import { DemoNote, PageHero, Reveal, ResortPhoto, SectionHeading } from "~/components/resort/primitives";
import { formatPHP } from "~/lib/format";
import { cn } from "~/lib/utils";
import type { RoomType } from "~/types";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Rooms, Suites & Villas — Dream Gate" },
    { name: "description", content: "Garden rooms, lagoon-view kings, family suites and private pool villas, all with waterpark access included." },
  ];
}

export async function loader() {
  return { rooms: await getRooms() };
}

const included = [
  "Waterpark access every day of your stay",
  "Breakfast at Coral Kitchen",
  "Early float on the Lazy Palms River from 09:00",
  "Free resort Wi-Fi and parking",
];

function RoomRow({ room, index }: { room: RoomType; index: number }) {
  const flip = index % 2 === 1;
  const [main, second] = room.photos;
  const facts = [
    { icon: Maximize2, label: `${room.sizeSqm} m²` },
    { icon: Users, label: `Up to ${room.maxGuests} guests` },
    { icon: BedDouble, label: room.beds },
    { icon: Eye, label: `${room.view} view` },
  ];
  return (
    <article id={room.id} className="scroll-mt-24 py-14 md:py-20">
      <div className={cn("grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16", flip && "lg:grid-cols-[1fr_1.25fr]")}>
        <Reveal className={cn("relative", flip && "lg:order-2")}>
          <div className="aspect-[4/3] overflow-hidden rounded-[2rem]">
            <ResortPhoto photo={main} ratio={0.75} sizes="(min-width: 1024px) 55vw, 100vw" />
          </div>
          {second && (
            <div className={cn("absolute -bottom-8 hidden aspect-square w-[34%] overflow-hidden rounded-3xl border-8 border-shell md:block", flip ? "-left-6" : "-right-6")}>
              <ResortPhoto photo={second} ratio={1} sizes="20vw" />
            </div>
          )}
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">{String(index + 1).padStart(2, "0")} · {room.view}</p>
          <h2 className="display-md mt-3 text-ocean-900">{room.name}</h2>
          <p className="mt-3 text-lg font-medium text-ocean-800">{room.summary}</p>
          <p className="mt-3 leading-relaxed text-ink-soft">{room.description}</p>
          <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-start gap-2 text-ink">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-lagoon-600" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2">
            {room.amenities.map((a) => (
              <li key={a} className="rounded-full border border-sand-300 px-3 py-1 text-xs font-bold text-ocean-800">{a}</li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-sand-200 pt-6">
            <p>
              <span className="block text-xs uppercase tracking-widest text-ink-soft">From, per night</span>
              <span className="font-display text-3xl text-ocean-900">{formatPHP(room.pricePerNight)}</span>
            </p>
            <Link to={`/booking?type=stay&room=${room.id}`} className="btn-coral">Check availability</Link>
          </div>
        </Reveal>
      </div>
    </article>
  );
}

export default function Accommodations({ loaderData }: Route.ComponentProps) {
  const { rooms } = loaderData;
  return (
    <>
      <PageHero
        eyebrow="Accommodations"
        title={<>Rooms that open onto the <em className="text-aqua-100">water.</em></>}
        intro="Five ways to stay, from garden rooms to villas with their own plunge pool. Every stay includes the waterpark."
        photo={{ id: "1596178067639-5c6e68aea6dc", alt: "Villa terrace with a long private pool and palm trees" }}
      >
        <Link to="/booking?type=stay" className="btn-coral">Book a stay</Link>
        <a href="#compare" className="btn-ghost-light">Compare rooms</a>
      </PageHero>

      <section className="border-b border-sand-200 bg-sand-100">
        <div className="container-resort grid gap-6 py-10 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
          <p className="flex items-center gap-2 font-display text-2xl text-ocean-900">
            <Sparkles className="h-5 w-5 text-coral-500" aria-hidden="true" />
            Every stay includes
          </p>
          <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {included.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-ink">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-palm-600" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-resort divide-y divide-sand-200">
        {rooms.map((room, i) => (
          <RoomRow key={room.id} room={room} index={i} />
        ))}
      </div>

      <section id="compare" className="scroll-mt-24 bg-ocean-900 py-20 text-white md:py-24">
        <div className="container-resort">
          <SectionHeading tone="light" eyebrow="Compare" title="Find the right fit." intro={`Check-in from ${resortInfo.checkIn}, check-out by ${resortInfo.checkOut}.`} />
          <div className="mt-10 overflow-x-auto rounded-3xl border border-white/10">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Room comparison</caption>
              <thead className="bg-white/5 text-xs uppercase tracking-widest text-white/60">
                <tr>
                  <th scope="col" className="px-5 py-4">Room</th>
                  <th scope="col" className="px-5 py-4">Size</th>
                  <th scope="col" className="px-5 py-4">Sleeps</th>
                  <th scope="col" className="px-5 py-4">Beds</th>
                  <th scope="col" className="px-5 py-4">View</th>
                  <th scope="col" className="px-5 py-4 text-right">From / night</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {rooms.map((room) => (
                  <tr key={room.id} className="transition-colors hover:bg-white/5">
                    <th scope="row" className="px-5 py-4 font-display text-lg font-normal">
                      <a href={`#${room.id}`} className="hover:text-aqua-300">{room.name}</a>
                    </th>
                    <td className="px-5 py-4 text-white/75">{room.sizeSqm} m²</td>
                    <td className="px-5 py-4 text-white/75">{room.maxGuests} ({room.maxAdults} adults max)</td>
                    <td className="px-5 py-4 text-white/75">{room.beds}</td>
                    <td className="px-5 py-4 text-white/75">{room.view}</td>
                    <td className="px-5 py-4 text-right font-bold">{formatPHP(room.pricePerNight)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <DemoNote className="mt-6 border-white/10 bg-white/5 text-white/70">
            Rates, room inventory and availability are sample data. Stays of three nights or more receive 10% off automatically.
          </DemoNote>
        </div>
      </section>
    </>
  );
}

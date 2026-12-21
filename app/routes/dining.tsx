import { Link } from "react-router";
import { Baby, Clock, MapPin } from "lucide-react";
import type { Route } from "./+types/dining";
import { getDiningVenues } from "~/api/resort";
import { DemoNote, PageHero, Reveal, ResortPhoto, SectionHeading } from "~/components/resort/primitives";
import { cn } from "~/lib/utils";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dining — Dream Gate" },
    { name: "description", content: "Open-air island dining, poolside bowls, a swim-up grill and a sunset cocktail lounge at Dream Gate." },
  ];
}

export async function loader() {
  return { venues: await getDiningVenues() };
}

const notes = [
  { title: "Dietary needs", body: "Vegetarian, gluten-free and nut-free options at every venue. Tell your server about allergies." },
  { title: "Cabana delivery", body: "Order from Tide & Lime and we'll bring it to your cabana or daybed." },
  { title: "Outside food", body: "Baby food and medical dietary items are welcome. Other outside food is not permitted in the waterpark (sample policy)." },
];

export default function Dining({ loaderData }: Route.ComponentProps) {
  const { venues } = loaderData;
  return (
    <>
      <PageHero
        eyebrow="Dining"
        title={<>Eat with your feet in the <em className="text-aqua-100">sand.</em></>}
        intro="Four venues, from a breakfast spread under the palms to sunset cocktails on the terrace."
        photo={{ id: "1794064639330-0873625e4d35", alt: "Outdoor patio with lanterns under palm trees at night" }}
      />

      <section className="py-20 md:py-28">
        <div className="container-resort space-y-24 md:space-y-32">
          {venues.map((venue, i) => (
            <article key={venue.id} id={venue.id} className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <Reveal className={cn("lg:col-span-7", i % 2 === 1 && "lg:order-2 lg:col-start-6")}>
                <div className="aspect-[3/2] overflow-hidden rounded-[2rem]">
                  <ResortPhoto photo={venue.photo} ratio={0.667} sizes="(min-width: 1024px) 58vw, 100vw" />
                </div>
              </Reveal>
              <Reveal delay={0.1} className={cn("lg:col-span-5", i % 2 === 1 && "lg:order-1 lg:col-start-1")}>
                <p className="eyebrow">{venue.style}</p>
                <h2 className="display-md mt-3 text-ocean-900">{venue.name}</h2>
                <p className="mt-4 leading-relaxed text-ink-soft">{venue.description}</p>
                <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-sand-200 py-5 text-sm">
                  <div className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 text-lagoon-600" aria-hidden="true" /><div><dt className="sr-only">Hours</dt><dd>{venue.hours}</dd></div></div>
                  <div className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-lagoon-600" aria-hidden="true" /><div><dt className="sr-only">Location</dt><dd>{venue.location}</dd></div></div>
                  <div><dt className="sr-only">Price</dt><dd className="font-bold tracking-widest text-ocean-800" aria-label={`Price level ${venue.priceLevel} of 3`}>{"₱".repeat(venue.priceLevel)}<span className="text-sand-300">{"₱".repeat(3 - venue.priceLevel)}</span></dd></div>
                  <div className="flex items-start gap-2"><Baby className="mt-0.5 h-4 w-4 text-lagoon-600" aria-hidden="true" /><dd>{venue.familyFriendly ? "Family friendly" : "Adults after 18:00"}</dd></div>
                </dl>
                <ul className="mt-5 space-y-2 text-sm text-ink">
                  {venue.highlights.map((h) => (
                    <li key={h} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-coral-500" aria-hidden="true" />{h}</li>
                  ))}
                </ul>
              </Reveal>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-sand-100 py-20">
        <div className="container-resort">
          <SectionHeading eyebrow="Good to know" title="Dining notes" />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {notes.map((note) => (
              <div key={note.title} className="border-t-2 border-ocean-800 pt-5">
                <h3 className="font-display text-xl text-ocean-900">{note.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{note.body}</p>
              </div>
            ))}
          </div>
          <DemoNote className="mt-10 max-w-3xl">Menus, opening hours and policies are sample content for this demonstration.</DemoNote>
          <Link to="/booking?type=day-pass" className="btn-coral mt-8">Add a lunch voucher to your day pass</Link>
        </div>
      </section>
    </>
  );
}

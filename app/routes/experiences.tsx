import { Link } from "react-router";
import { ArrowRight, Check, MapPin, Users } from "lucide-react";
import type { Route } from "./+types/experiences";
import { getCabanas, getExperiences } from "~/api/resort";
import { DemoNote, PageHero, Reveal, ResortPhoto, SectionHeading } from "~/components/resort/primitives";
import { formatPHP } from "~/lib/format";
import { cn } from "~/lib/utils";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Cabanas & Resort Experiences — Dream Gate" },
    { name: "description", content: "Private cabanas, poolside lounges, Tidewater Spa, family recreation and the Sunset Deck at Dream Gate." },
  ];
}

export async function loader() {
  const [cabanas, experiences] = await Promise.all([getCabanas(), getExperiences()]);
  return { cabanas, experiences };
}

export default function Experiences({ loaderData }: Route.ComponentProps) {
  const { cabanas, experiences } = loaderData;
  const others = experiences.filter((e) => e.kind !== "cabana");

  return (
    <>
      <PageHero
        eyebrow="Experiences"
        title={<>Your own corner of <em className="text-aqua-100">paradise.</em></>}
        intro="Reserve a cabana for the day, book a treatment after the slides or settle in on the Sunset Deck."
        photo={{ id: "1582719508461-905c673771fd", alt: "Wooden loungers on a deck facing the sea" }}
      >
        <Link to="/booking?type=cabana" className="btn-coral">Reserve a cabana</Link>
      </PageHero>

      <section id="cabanas" className="scroll-mt-24 py-20 md:py-28">
        <div className="container-resort">
          <SectionHeading
            eyebrow="Private cabanas"
            title="A shaded base camp for the day."
            intro="Choose a morning (10:00–14:00), an afternoon (14:00–18:00) or the full day. Cabanas don't include park admission, but you can add day passes in the same booking."
          />
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {cabanas.map((cabana, i) => (
              <Reveal key={cabana.id} delay={(i % 2) * 0.08}>
                <article className="group flex h-full flex-col overflow-hidden rounded-[2rem] bg-white shadow-[0_1px_0_rgba(11,59,79,0.06)]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <ResortPhoto photo={cabana.photo} ratio={0.625} sizes="(min-width: 768px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ocean-900">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" /> Up to {cabana.maxGuests}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 md:p-8">
                    <p className="flex items-center gap-1.5 text-sm text-ink-soft"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{cabana.location}</p>
                    <h3 className="mt-2 font-display text-3xl text-ocean-900">{cabana.name}</h3>
                    <p className="mt-3 text-ink-soft">{cabana.description}</p>
                    <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                      {cabana.inclusions.map((inc) => (
                        <li key={inc} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-palm-600" aria-hidden="true" />{inc}</li>
                      ))}
                    </ul>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-sand-200 pt-6">
                      <dl className="flex gap-6 text-sm">
                        <div><dt className="text-xs uppercase tracking-widest text-ink-soft">Half day</dt><dd className="font-bold">{formatPHP(cabana.prices.morning)}</dd></div>
                        <div><dt className="text-xs uppercase tracking-widest text-ink-soft">Full day</dt><dd className="font-bold">{formatPHP(cabana.prices["full-day"])}</dd></div>
                      </dl>
                      <Link to={`/booking?type=cabana&cabana=${cabana.id}`} className="btn-ocean">Reserve</Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <DemoNote className="mt-8 max-w-3xl">Cabana prices, inclusions and availability are sample data for this demonstration.</DemoNote>
        </div>
      </section>

      <section className="bg-sand-100 py-20 md:py-28">
        <div className="container-resort">
          <SectionHeading eyebrow="Around the resort" title="More ways to spend the day." />
          <div className="mt-14 space-y-20 md:space-y-28">
            {others.map((exp, i) => (
              <article key={exp.id} id={exp.id} className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-16">
                <Reveal className={cn("aspect-[5/4] overflow-hidden rounded-[2rem]", i % 2 === 1 && "md:order-2")}>
                  <ResortPhoto photo={exp.photo} ratio={0.8} sizes="(min-width: 768px) 50vw, 100vw" />
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="eyebrow">{exp.kind}</p>
                  <h3 className="display-md mt-3 text-ocean-900">{exp.name}</h3>
                  <p className="mt-3 text-lg font-medium text-ocean-800">{exp.summary}</p>
                  <p className="mt-3 leading-relaxed text-ink-soft">{exp.description}</p>
                  <ul className="mt-6 space-y-2 border-t border-sand-300 pt-5 text-sm">
                    {exp.details.map((d) => (
                      <li key={d} className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-palm-600" aria-hidden="true" />{d}</li>
                    ))}
                  </ul>
                  {exp.cta && (
                    <Link to={exp.cta.to} className="link-underline mt-6 text-coral-600">{exp.cta.label} <ArrowRight className="h-4 w-4" /></Link>
                  )}
                </Reveal>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

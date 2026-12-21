import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BedDouble, Clock, MapPin, Maximize2, Phone, Plus, Users } from "lucide-react";
import { Reveal, ResortPhoto, SectionHeading } from "~/components/resort/primitives";
import { CATEGORY_LABEL, RequirementChip } from "~/components/resort/attraction-meta";
import { formatPHP } from "~/lib/format";
import { cn } from "~/lib/utils";
import type { DiningVenue, Experience, FaqItem, Offer, ResortInfo, RoomType, WaterAttraction } from "~/types";

export function Highlights() {
  const items = [
    { value: "12", label: "slides, pools & rides" },
    { value: "600 m", label: "lazy river through the palms" },
    { value: "4,000 m²", label: "wave lagoon" },
    { value: "5", label: "room & villa styles" },
  ];
  return (
    <section aria-label="Resort at a glance" className="border-b border-sand-200 bg-shell">
      <dl className="container-resort grid grid-cols-2 gap-y-8 py-12 md:grid-cols-4">
        {items.map((item, i) => (
          <Reveal key={item.label} delay={i * 0.06} className="border-l border-sand-300 pl-5">
            <dt className="sr-only">{item.label}</dt>
            <dd className="font-display text-4xl font-medium text-ocean-800 md:text-5xl">{item.value}</dd>
            <dd className="mt-1 text-sm text-ink-soft">{item.label}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}

export function FeaturedAttractions({ attractions }: { attractions: WaterAttraction[] }) {
  const featured = attractions.filter((a) => a.featured).slice(0, 5);
  const [lead, ...rest] = featured;
  if (!lead) return null;
  return (
    <section className="py-20 md:py-28">
      <div className="container-resort">
        <SectionHeading
          eyebrow="01 — The Waterpark"
          title={<>Twelve ways to get <em className="text-lagoon-600">soaked.</em></>}
          intro="From a near-vertical drop to a slow float under the palms — choose your pace, then change your mind after lunch."
          action={<Link to="/waterpark" className="link-underline text-ocean-800">All attractions <ArrowRight className="h-4 w-4" /></Link>}
        />
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:gap-5 xl:grid-cols-4 xl:grid-rows-2">
          {[lead, ...rest].map((a, i) => (
            <Reveal key={a.id} delay={i * 0.05} className={cn(i === 0 && "md:col-span-2 xl:row-span-2")}>
              <Link
                to={`/waterpark#${a.id}`}
                className={cn(
                  "group relative block h-full overflow-hidden rounded-3xl bg-ocean-900",
                  i === 0 ? "aspect-[4/5] md:aspect-[16/9] xl:aspect-auto xl:min-h-[600px]" : "aspect-[4/5] md:aspect-[4/3] xl:aspect-auto xl:min-h-[290px]",
                )}
              >
                <ResortPhoto photo={a.photo} sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"} className="absolute inset-0 transition-transform duration-700 ease-(--ease-tide) group-hover:scale-[1.04]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/85 via-ocean-950/10 to-transparent" />
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  <RequirementChip attraction={a} />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.2em] text-aqua-300">{CATEGORY_LABEL[a.category]}</p>
                  <h3 className={cn("mt-1.5 font-display font-medium", i === 0 ? "text-4xl md:text-5xl" : "text-2xl")}>{a.name}</h3>
                  <p className={cn("mt-2 text-white/80", i === 0 ? "max-w-md text-base" : "line-clamp-2 text-sm")}>{a.tagline}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Hover-to-preview list of experiences (desktop) that becomes a stacked list on mobile. */
export function ResortExperiences({ experiences }: { experiences: Experience[] }) {
  const [active, setActive] = useState(0);
  const current = experiences[active];
  if (!current) return null;
  return (
    <section className="bg-sand-100 py-20 md:py-28">
      <div className="container-resort grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="02 — Beyond the slides"
            title={<>Slow days are part of the plan.</>}
            intro="Cabanas with their own host, a spa for after the slides, and a deck built for sunset."
          />
          <ul className="mt-10 border-t border-sand-300">
            {experiences.map((exp, i) => (
              <li key={exp.id} className="border-b border-sand-300">
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  aria-expanded={active === i}
                  className="group flex w-full items-baseline justify-between gap-4 py-5 text-left"
                >
                  <span className={cn("font-display text-2xl transition-colors md:text-3xl", active === i ? "text-ocean-900" : "text-ocean-900/45 group-hover:text-ocean-900/80")}>
                    {exp.name}
                  </span>
                  <Plus className={cn("h-5 w-5 shrink-0 transition-transform", active === i ? "rotate-45 text-coral-500" : "text-ink-soft")} aria-hidden="true" />
                </button>
                <AnimatePresence initial={false}>
                  {active === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6">
                        <div className="mb-4 aspect-[16/10] overflow-hidden rounded-2xl lg:hidden">
                          <ResortPhoto photo={exp.photo} ratio={0.62} sizes="100vw" />
                        </div>
                        <p className="max-w-lg text-ink-soft">{exp.summary}</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {exp.details.map((d) => (
                            <li key={d} className="rounded-full bg-white px-3 py-1 text-xs font-bold text-ocean-800">{d}</li>
                          ))}
                        </ul>
                        {exp.cta && (
                          <Link to={exp.cta.to} className="link-underline mt-4 text-sm text-coral-600">{exp.cta.label} <ArrowRight className="h-4 w-4" /></Link>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
          <Link to="/experiences" className="btn-ghost-dark mt-8">Explore experiences</Link>
        </div>
        <div className="relative hidden lg:block">
          <div className="sticky top-28 aspect-[4/5] overflow-hidden rounded-[2rem]">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <ResortPhoto photo={current.photo} ratio={1.25} sizes="45vw" />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StayTeaser({ rooms }: { rooms: RoomType[] }) {
  const featured = rooms.filter((r) => r.featured).slice(0, 3);
  const from = Math.min(...rooms.map((r) => r.pricePerNight));
  return (
    <section className="bg-ocean-900 py-20 text-white md:py-28">
      <div className="container-resort">
        <SectionHeading
          tone="light"
          eyebrow="03 — Stay over"
          title={<>Wake up next to the <em className="text-aqua-300">lagoon.</em></>}
          intro={<>Every stay includes waterpark access from check-in to check-out and breakfast at Coral Kitchen. Rooms from {formatPHP(from)} a night.</>}
          action={<Link to="/accommodations" className="btn-ghost-light">All rooms &amp; villas</Link>}
        />
        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {featured.map((room, i) => (
            <Reveal key={room.id} delay={i * 0.08}>
              <Link to={`/accommodations#${room.id}`} className="group block">
                <div className={cn("overflow-hidden rounded-3xl", i === 1 ? "aspect-[4/5] md:mt-12" : "aspect-[4/5]")}>
                  <ResortPhoto photo={room.photos[0]} ratio={1.25} sizes="(min-width: 768px) 33vw, 100vw" className="transition-transform duration-700 ease-(--ease-tide) group-hover:scale-[1.04]" />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl">{room.name}</h3>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/65">
                      <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5" />Up to {room.maxGuests}</span>
                      <span className="inline-flex items-center gap-1.5"><BedDouble className="h-3.5 w-3.5" />{room.beds.split(",")[0]}</span>
                      <span className="inline-flex items-center gap-1.5"><Maximize2 className="h-3.5 w-3.5" />{room.sizeSqm} m²</span>
                    </p>
                  </div>
                  <p className="shrink-0 text-right">
                    <span className="block text-[0.65rem] uppercase tracking-widest text-white/50">from</span>
                    <span className="font-bold">{formatPHP(room.pricePerNight)}</span>
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DiningTeaser({ venues }: { venues: DiningVenue[] }) {
  const [first, second] = venues;
  return (
    <section className="py-20 md:py-28">
      <div className="container-resort grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative pb-16 lg:pb-24">
          {first && (
            <Reveal className="aspect-[5/4] w-[85%] overflow-hidden rounded-3xl">
              <ResortPhoto photo={first.photo} ratio={0.8} sizes="(min-width: 1024px) 45vw, 85vw" />
            </Reveal>
          )}
          {second && (
            <Reveal delay={0.15} className="absolute right-0 bottom-0 aspect-square w-[48%] overflow-hidden rounded-3xl border-8 border-shell">
              <ResortPhoto photo={second.photo} ratio={1} sizes="(min-width: 1024px) 25vw, 50vw" />
            </Reveal>
          )}
        </div>
        <div>
          <SectionHeading eyebrow="04 — Eat & drink" title="Island flavours, served poolside." intro="Grilled seafood under the palms, poke bowls in your swimwear and sunset cocktails on the terrace." />
          <ul className="mt-8 divide-y divide-sand-200 border-y border-sand-200">
            {venues.map((v) => (
              <li key={v.id} className="flex items-baseline justify-between gap-4 py-4">
                <div>
                  <p className="font-display text-xl text-ocean-900">{v.name}</p>
                  <p className="text-sm text-ink-soft">{v.style}</p>
                </div>
                <p className="shrink-0 text-sm text-ink-soft"><Clock className="mr-1 inline h-3.5 w-3.5" />{v.hours}</p>
              </li>
            ))}
          </ul>
          <Link to="/dining" className="link-underline mt-8 text-ocean-800">See dining <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}

export function OffersBand({ offers }: { offers: Offer[] }) {
  return (
    <section className="bg-foam py-20 md:py-24">
      <div className="container-resort">
        <SectionHeading
          eyebrow="05 — Offers"
          title="Good reasons to come back."
          action={<Link to="/offers" className="link-underline text-ocean-800">All offers <ArrowRight className="h-4 w-4" /></Link>}
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {offers.slice(0, 2).map((offer, i) => (
            <Reveal key={offer.id} delay={i * 0.08}>
              <article className="group grid h-full overflow-hidden rounded-3xl bg-white sm:grid-cols-[0.9fr_1fr]">
                <div className="aspect-[4/3] overflow-hidden sm:aspect-auto">
                  <ResortPhoto photo={offer.photo} sizes="(min-width: 768px) 25vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
                </div>
                <div className="flex flex-col p-6 md:p-7">
                  <span className="self-start rounded-full bg-coral-100 px-3 py-1 text-xs font-bold text-coral-600">{offer.badge}</span>
                  <h3 className="mt-4 font-display text-2xl text-ocean-900">{offer.title}</h3>
                  <p className="mt-2 flex-1 text-ink-soft">{offer.summary}</p>
                  <Link to={`/booking?${new URLSearchParams(offer.bookingParams)}`} className="link-underline mt-6 self-start text-sm text-coral-600">
                    Book this offer <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ faqs }: { faqs: FaqItem[] }) {
  return (
    <section id="faq" className="scroll-mt-24 py-20 md:py-28">
      <div className="container-resort grid gap-12 lg:grid-cols-[1fr_1.6fr]">
        <SectionHeading eyebrow="Before you go" title="Questions, answered." intro="Anything else? Our guest services team is on hand from 08:00 to 20:00." />
        <div className="divide-y divide-sand-200 border-y border-sand-200">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl text-ocean-900">
                {faq.question}
                <Plus className="h-5 w-5 shrink-0 text-lagoon-600 transition-transform group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-ink-soft">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function VisitInfo({ info }: { info: ResortInfo }) {
  const blocks = [
    { icon: Clock, title: "Opening hours", lines: [info.parkHours, `Resort check-in ${info.checkIn} · check-out ${info.checkOut}`] },
    { icon: MapPin, title: "Find us", lines: info.addressLines },
    { icon: Phone, title: "Talk to us", lines: [info.phone, info.email] },
  ];
  return (
    <section className="relative isolate overflow-hidden bg-ocean-800 py-20 text-white md:py-24">
      <div className="absolute inset-0 -z-10 opacity-25">
        <ResortPhoto photo={{ id: "1758192838598-a1de4da5dcaf", alt: "" }} sizes="100vw" />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ocean-950 via-ocean-900/90 to-ocean-900/60" />
      <div className="container-resort">
        <h2 className="display-lg max-w-2xl">Your day at the lagoon starts here.</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {blocks.map(({ icon: Icon, title, lines }) => (
            <div key={title} className="border-t border-white/20 pt-5">
              <Icon className="h-5 w-5 text-aqua-300" aria-hidden="true" />
              <h3 className="mt-3 font-bold">{title}</h3>
              {lines.map((line) => (
                <p key={line} className="mt-1 text-sm text-white/70">{line}</p>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link to="/booking?type=day-pass" className="btn-coral">Buy day passes</Link>
          <Link to="/booking?type=stay" className="btn-ghost-light">Plan a stay</Link>
        </div>
      </div>
    </section>
  );
}


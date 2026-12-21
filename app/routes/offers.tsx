import { Link } from "react-router";
import { ArrowRight, Sparkles } from "lucide-react";
import type { Route } from "./+types/offers";
import { getOffers } from "~/api/resort";
import { DemoNote, PageHero, Reveal, ResortPhoto } from "~/components/resort/primitives";
import { BOOKING_KIND_LABEL } from "~/lib/booking/types";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Offers & Packages — Dream Gate" },
    { name: "description", content: "Weekday day-pass savings, longer-stay discounts, family getaways and cabana celebrations." },
  ];
}

export async function loader() {
  return { offers: await getOffers() };
}

export default function Offers({ loaderData }: Route.ComponentProps) {
  const { offers } = loaderData;
  const automatic = offers.filter((o) => o.automaticRule);

  return (
    <>
      <PageHero
        eyebrow="Offers"
        title={<>More sun for <em className="text-aqua-100">less.</em></>}
        intro="Savings that apply automatically when you book, plus packages for families and celebrations."
        photo={{ id: "1788059284971-85ad138c31ba", alt: "Pool reflecting palm trees at golden hour" }}
      />

      <section className="border-b border-sand-200 bg-foam">
        <div className="container-resort flex flex-col gap-4 py-8 md:flex-row md:items-center md:gap-10">
          <p className="flex items-center gap-2 font-display text-xl text-ocean-900"><Sparkles className="h-5 w-5 text-coral-500" aria-hidden="true" />Applied automatically</p>
          <ul className="flex flex-wrap gap-2">
            {automatic.map((o) => (
              <li key={o.id} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-ocean-800">{o.automaticRule}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container-resort grid gap-x-8 gap-y-16 md:grid-cols-2">
          {offers.map((offer, i) => (
            <Reveal key={offer.id} delay={(i % 2) * 0.08}>
              <article className="group">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem]">
                  <ResortPhoto photo={offer.photo} ratio={0.667} sizes="(min-width: 768px) 50vw, 100vw" className="transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="absolute top-5 left-5 rounded-full bg-coral-500 px-4 py-1.5 text-sm font-bold text-white">{offer.badge}</span>
                </div>
                <p className="eyebrow mt-6">{BOOKING_KIND_LABEL[offer.kind]}</p>
                <h2 className="mt-2 font-display text-3xl text-ocean-900">{offer.title}</h2>
                <p className="mt-3 text-lg text-ink-soft">{offer.summary}</p>
                <ul className="mt-4 space-y-1 text-sm text-ink-soft">
                  {offer.terms.map((t) => (
                    <li key={t}>— {t}</li>
                  ))}
                </ul>
                <Link to={`/booking?${new URLSearchParams(offer.bookingParams)}`} className="btn-ocean mt-6">
                  Book this offer <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="container-resort">
          <DemoNote className="mt-16 max-w-3xl">Offers and terms are sample content. The two automatic discounts are calculated by the booking engine and shown in your summary before you confirm.</DemoNote>
        </div>
      </section>
    </>
  );
}

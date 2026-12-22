import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import type { Route } from "./+types/waterpark";
import { getAttractions } from "~/api/resort";
import { DemoNote, PageHero, Reveal, ResortPhoto, SectionHeading } from "~/components/resort/primitives";
import { CATEGORY_LABEL, Intensity, RequirementChip, StatusChip, requirementText } from "~/components/resort/attraction-meta";
import { cn } from "~/lib/utils";
import { withLiveStatus } from "~/server/attractions.server";
import type { AttractionCategory, WaterAttraction } from "~/types";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "The Waterpark — Dream Gate" },
    { name: "description", content: "Thrill slides, family rafts, a kids' splash zone, a lazy river and the Great Wave Lagoon. Heights, ages and safety information for every attraction." },
  ];
}

export async function loader() {
  return { attractions: await withLiveStatus(await getAttractions()) };
}

const CATEGORIES = Object.keys(CATEGORY_LABEL) as AttractionCategory[];

const HEIGHT_BANDS = [
  { label: "Under 97 cm", test: (a: WaterAttraction) => !a.minHeightCm && !a.minAge },
  { label: "97 cm and up", test: (a: WaterAttraction) => !a.minAge && (a.minHeightCm ?? 0) <= 97 },
  { label: "107 cm and up", test: (a: WaterAttraction) => !a.minAge && (a.minHeightCm ?? 0) <= 107 },
  { label: "122 cm and up", test: (a: WaterAttraction) => !a.minAge || a.minAge < 18 },
];

function AttractionCard({ attraction }: { attraction: WaterAttraction }) {
  return (
    <article id={attraction.id} className="group flex scroll-mt-40 flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
        <ResortPhoto photo={attraction.photo} ratio={0.75} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-700 ease-(--ease-tide) group-hover:scale-[1.04]" />
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          <RequirementChip attraction={attraction} />
        </div>
        <span className="absolute bottom-0 left-6 h-1 w-16 rounded-t-full" style={{ background: attraction.accent }} aria-hidden="true" />
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow">{CATEGORY_LABEL[attraction.category]}</p>
          <StatusChip attraction={attraction} />
        </div>
        <h3 className="mt-2 font-display text-3xl text-ocean-900">{attraction.name}</h3>
        <p className="mt-1 font-medium text-ocean-800">{attraction.tagline}</p>
        <p className="mt-3 text-ink-soft">{attraction.description}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-sand-200 pt-4 text-sm">
          <div>
            <dt className="text-xs font-bold uppercase tracking-widest text-ink-soft">Requirement</dt>
            <dd className="mt-1 font-bold text-ink">{requirementText(attraction)}</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-widest text-ink-soft">Intensity</dt>
            <dd className="mt-1"><Intensity level={attraction.intensity} /></dd>
          </div>
        </dl>
        {attraction.supervision && <p className="mt-3 text-sm text-ink-soft">{attraction.supervision}</p>}
        <details className="group/details mt-4 rounded-2xl bg-sand-100 px-4 py-3 [&_summary::-webkit-details-marker]:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-bold text-ocean-800">
            <ShieldCheck className="h-4 w-4 text-lagoon-600" aria-hidden="true" />
            Safety information
            <span className="ml-auto text-ink-soft transition-transform group-open/details:rotate-45" aria-hidden="true">+</span>
          </summary>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-soft">
            {attraction.safety.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}

export default function Waterpark({ loaderData }: Route.ComponentProps) {
  const { attractions } = loaderData;
  const [params, setParams] = useSearchParams();
  const raw = params.get("category");
  const active = CATEGORIES.includes(raw as AttractionCategory) ? (raw as AttractionCategory) : null;

  const visible = useMemo(
    () => (active ? attractions.filter((a) => a.category === active) : attractions),
    [attractions, active],
  );

  const select = (category: AttractionCategory | null) => {
    const next = new URLSearchParams(params);
    if (category) next.set("category", category);
    else next.delete("category");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const tabs: { id: AttractionCategory | null; label: string; count: number }[] = [
    { id: null, label: "All", count: attractions.length },
    ...CATEGORIES.map((c) => ({ id: c, label: CATEGORY_LABEL[c], count: attractions.filter((a) => a.category === c).length })),
  ];

  return (
    <>
      <PageHero
        eyebrow="The Waterpark"
        title={<>Choose your <em className="text-aqua-100">splash.</em></>}
        intro="Thrill slides, family rafts, a splash playground for little ones and plenty of places to float. Heights, ages and safety notes for every attraction are below."
        photo={{ id: "1781914745792-bb52a85fc3e2", alt: "Colourful slide tower over a blue pool" }}
      >
        <Link to="/booking?type=day-pass" className="btn-coral">Buy day passes</Link>
        <a href="#height-guide" className="btn-ghost-light">Height guide</a>
      </PageHero>

      <div className="sticky top-18 z-30 border-b border-sand-200 bg-shell/95 backdrop-blur-md">
        <div className="container-resort">
          <div role="tablist" aria-label="Attraction categories" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 py-3 sm:mx-0 sm:px-0">
            {tabs.map((tab) => {
              const selected = tab.id === active;
              return (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => select(tab.id)}
                  className={cn(
                    "relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition-colors",
                    selected ? "text-white" : "text-ocean-800 hover:bg-ocean-800/5",
                  )}
                >
                  {selected && <motion.span layoutId="category-pill" className="absolute inset-0 rounded-full bg-ocean-800" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  <span className="relative">{tab.label} <span className={cn("ml-1 font-medium", selected ? "text-white/60" : "text-ink-soft")}>{tab.count}</span></span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section className="py-14 md:py-20">
        <div className="container-resort">
          <DemoNote className="mb-10 max-w-3xl">
            Opening times and ride requirements are sample information for this demonstration. Operating status can be changed from the demo staff console, and resets every day.
          </DemoNote>
          <motion.div layout className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {visible.map((a) => (
                <motion.div key={a.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                  <AttractionCard attraction={a} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <section id="height-guide" className="scroll-mt-32 bg-sand-100 py-20 md:py-24">
        <div className="container-resort">
          <SectionHeading
            eyebrow="Height guide"
            title="What can they ride?"
            intro="Height is measured in bare feet at the ride entrance. Guests under 122 cm need an adult with them on family attractions."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {HEIGHT_BANDS.map((band, i) => {
              const list = attractions.filter(band.test);
              return (
                <Reveal key={band.label} delay={i * 0.06} className="rounded-3xl bg-white p-6">
                  <p className="font-display text-2xl text-ocean-900">{band.label}</p>
                  <p className="mt-1 text-sm text-ink-soft">{list.length} attractions</p>
                  <ul className="mt-4 space-y-1.5 text-sm">
                    {list.map((a) => (
                      <li key={a.id}>
                        <a href={`#${a.id}`} className="text-ocean-800 hover:text-coral-600">{a.name}</a>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-6 text-sm text-ink-soft">Horizon Pool is for guests aged 18 and over. Surf Reef sessions are for confident swimmers aged 8+.</p>
        </div>
      </section>
    </>
  );
}

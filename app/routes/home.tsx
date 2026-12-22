import { Link } from "react-router";
import { motion } from "framer-motion";
import type { Route } from "./+types/home";
import {
  getAttractions,
  getCabanas,
  getDiningVenues,
  getExperiences,
  getFaqs,
  getOffers,
  getRooms,
} from "~/api/resort";
import { resortInfo } from "~/data/resort";
import { QuickBooking } from "~/components/home/QuickBooking";
import {
  DiningTeaser,
  Faq,
  FeaturedAttractions,
  Highlights,
  OffersBand,
  ResortExperiences,
  StayTeaser,
  VisitInfo,
} from "~/components/home/HomeSections";
import { ResortPhoto } from "~/components/resort/primitives";
import { withLiveStatus } from "~/server/attractions.server";

export const handle = { overlayHeader: true };

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Dream Gate Waterpark & Resort — Make a splash. Stay a little longer." },
    {
      name: "description",
      content:
        "Slides, a 600 m lazy river, private cabanas and resort stays with waterpark access included. Plan your visit to Dream Gate.",
    },
  ];
}

export async function loader() {
  const [attractions, cabanas, rooms, experiences, dining, offers, faqs] = await Promise.all([
    getAttractions().then(withLiveStatus),
    getCabanas(),
    getRooms(),
    getExperiences(),
    getDiningVenues(),
    getOffers(),
    getFaqs(),
  ]);
  return { attractions, cabanas, rooms, experiences, dining, offers, faqs };
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function Home({ loaderData }: Route.ComponentProps) {
  const { attractions, cabanas, rooms, experiences, dining, offers, faqs } = loaderData;
  return (
    <>
      <section className="relative isolate bg-shell">
        <div className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-ocean-950 pt-28 pb-40 md:min-h-[92svh] md:pb-48">
          <div className="absolute inset-0 -z-10">
            <ResortPhoto
              photo={{ id: "1781735562676-46df9b3bbf59", alt: "Colourful water slides and pools framed by palm trees" }}
              priority
              sizes="100vw"
              className="hero-zoom object-[50%_60%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/90 via-ocean-950/30 to-ocean-950/40" />
            <div className="absolute inset-0 bg-gradient-to-r from-ocean-950/75 via-ocean-950/20 to-transparent" />
          </div>
          <div className="container-resort text-white">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="eyebrow text-aqua-300"
            >
              Waterpark &amp; Resort · Lagoon District
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.08, ease }}
              className="display-xl mt-5 max-w-4xl"
            >
              Make a splash.
              <br />
              <em className="font-normal text-aqua-100">Stay a little longer.</em>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
              className="mt-6 max-w-xl text-lg leading-relaxed text-white/85"
            >
              Twelve slides and pools, a lazy river through the palms and rooms a short walk from the wave lagoon.
              Come for the day, or stay the week.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link to="/booking" className="btn-coral px-7 py-3.5">Book your visit</Link>
              <Link to="/waterpark" className="btn-ghost-light px-7 py-3.5">Explore the waterpark</Link>
            </motion.div>
          </div>
        </div>
        <div className="relative z-10 -mt-28 pb-10 md:-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.4, ease }}
            className="container-resort"
          >
            <QuickBooking cabanas={cabanas} />
          </motion.div>
        </div>
      </section>

      <Highlights />
      <FeaturedAttractions attractions={attractions} />
      <ResortExperiences experiences={experiences} />
      <StayTeaser rooms={rooms} />
      <DiningTeaser venues={dining} />
      <OffersBand offers={offers} />
      <Faq faqs={faqs} />
      <VisitInfo info={resortInfo} />
    </>
  );
}

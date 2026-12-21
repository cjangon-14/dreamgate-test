import { Link } from "react-router";
import { Logo } from "~/components/resort/Logo";
import { resortInfo } from "~/data/resort";

const columns = [
  {
    title: "Plan",
    links: [
      { label: "Day passes", to: "/booking?type=day-pass" },
      { label: "Cabanas", to: "/booking?type=cabana" },
      { label: "Resort stays", to: "/booking?type=stay" },
      { label: "Offers", to: "/offers" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Waterpark", to: "/waterpark" },
      { label: "Accommodations", to: "/accommodations" },
      { label: "Experiences", to: "/experiences" },
      { label: "Dining", to: "/dining" },
    ],
  },
  {
    title: "Your visit",
    links: [
      { label: "My Bookings", to: "/my-bookings" },
      { label: "Find a booking", to: "/my-bookings#find" },
      { label: "Visitor FAQ", to: "/#faq" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ocean-950 text-white/80">
      <div className="waterline waterline-animated opacity-60" aria-hidden="true" />
      <div className="container-resort grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo tone="light" />
          <p className="mt-6 font-display text-2xl leading-snug text-white">
            {resortInfo.tagline}
          </p>
          <address className="mt-6 space-y-1 text-sm not-italic text-white/60">
            {resortInfo.addressLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>{resortInfo.phone}</p>
            <p>{resortInfo.email}</p>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-aqua-300">{col.title}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-resort flex flex-col gap-3 py-6 text-xs text-white/50 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Dream Gate. A fictional resort built as a portfolio demonstration.</p>
          <p>Prices, hours, availability and attraction status are sample data. Photography: Unsplash.</p>
        </div>
      </div>
    </footer>
  );
}

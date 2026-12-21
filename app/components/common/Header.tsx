import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useMatches } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Menu, X } from "lucide-react";
import { Logo } from "~/components/resort/Logo";
import { cn } from "~/lib/utils";

export const navLinks = [
  { label: "Home", to: "/" },
  { label: "Waterpark", to: "/waterpark" },
  { label: "Accommodations", to: "/accommodations" },
  { label: "Experiences", to: "/experiences" },
  { label: "Dining", to: "/dining" },
  { label: "Offers", to: "/offers" },
];

/** Routes can set `handle = { overlayHeader: true }` when they open with a dark full-bleed image. */
function useOverlayHeader() {
  const matches = useMatches();
  return matches.some((m) => (m.handle as { overlayHeader?: boolean } | undefined)?.overlayHeader);
}

export default function Header() {
  const overlay = useOverlayHeader();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const lenis = (window as unknown as { __lenis?: { stop(): void; start(): void } }).__lenis;
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open]);

  const transparent = overlay && !scrolled && !open;

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color] duration-500",
        transparent
          ? "bg-gradient-to-b from-ocean-950/55 to-transparent text-white"
          : "bg-shell/95 text-ocean-800 shadow-[0_1px_0_rgba(11,59,79,0.08)] backdrop-blur-md",
      )}
    >
      <div className="container-resort flex h-18 items-center justify-between gap-6">
        <Link to="/" aria-label="Dream Gate home" className="shrink-0">
          <Logo tone={transparent ? "light" : "dark"} />
        </Link>

        <nav aria-label="Main" className="hidden items-center lg:flex xl:gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                cn(
                  "relative whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors xl:px-3.5",
                  transparent ? "hover:bg-white/10" : "hover:bg-ocean-800/5",
                  isActive && "font-bold",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 xl:inset-x-3.5 rounded-full bg-coral-500"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              cn(
                "hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors md:inline-flex",
                transparent ? "hover:bg-white/10" : "hover:bg-ocean-800/5",
                isActive && "font-bold",
              )
            }
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            <span className="lg:max-xl:sr-only">My Bookings</span>
          </NavLink>
          <Link to="/booking" className="btn-coral hidden whitespace-nowrap px-5 py-2.5 sm:inline-flex">
            Book now
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "inline-flex h-11 w-11 items-center justify-center rounded-full lg:hidden",
              transparent ? "hover:bg-white/10" : "hover:bg-ocean-800/5",
            )}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

    </header>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-18 bottom-0 z-40 overflow-y-auto bg-shell px-5 pb-10 text-ocean-800 lg:hidden"
          >
            <ul className="divide-y divide-sand-200 border-b border-sand-200">
              {[...navLinks, { label: "My Bookings", to: "/my-bookings" }].map((link, i) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <NavLink
                    to={link.to}
                    end={link.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between py-4 font-display text-2xl",
                        isActive ? "text-coral-600" : "text-ocean-800",
                      )
                    }
                  >
                    {link.label}
                    <span aria-hidden="true" className="text-base text-ink-soft">→</span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <div className="mt-8 grid gap-3">
              <Link to="/booking?type=day-pass" className="btn-coral w-full py-4">Buy day passes</Link>
              <Link to="/booking?type=stay" className="btn-ghost-dark w-full py-4">Book a resort stay</Link>
            </div>
            <p className="mt-8 text-sm text-ink-soft">Waterpark open daily 10:00–18:00 (sample hours).</p>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}

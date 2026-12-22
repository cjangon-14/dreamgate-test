import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { Search, UserRound } from "lucide-react";
import type { Route } from "./+types/my-bookings";
import { effectiveStatus, findBooking, getMyBookings, SAMPLE_LOOKUP, type BookingResponse } from "~/api/bookings";
import { BookingListItem } from "~/components/booking/BookingRecord";
import { DemoNote } from "~/components/resort/primitives";
import { validateGuest } from "~/lib/booking/validation";
import type { GuestDetails } from "~/lib/booking/types";
import { clearGuestProfile, emptyGuest, loadGuestProfile, saveGuestProfile } from "~/lib/profile";
import { cn } from "~/lib/utils";

export function meta({}: Route.MetaArgs) {
  return [{ title: "My Bookings — Dream Gate" }, { name: "robots", content: "noindex" }];
}

type Tab = "upcoming" | "past" | "cancelled";

function groupOf(b: BookingResponse): Tab {
  const status = effectiveStatus(b);
  if (status === 2) return "cancelled";
  if (status === 3) return "past";
  return "upcoming";
}

function FindBooking() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !email.trim()) {
      setError("Enter your booking reference and the email used to book.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const booking = await findBooking(code, email);
      navigate(`/my-bookings/${booking.booking_code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  };

  return (
    <form id="find" onSubmit={submit} className="scroll-mt-28 rounded-[1.75rem] bg-ocean-900 p-6 text-white md:p-8" noValidate>
      <Search className="h-6 w-6 text-aqua-300" aria-hidden="true" />
      <h2 className="mt-4 font-display text-2xl">Find a booking</h2>
      <p className="mt-1 text-sm text-white/70">Booked on another device? Look it up with your reference and email.</p>
      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="find-code" className="field-label text-white/60">Booking reference</label>
          <input id="find-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="DG-XXXXXXXX" autoCapitalize="characters" className="field-input font-mono uppercase" />
        </div>
        <div>
          <label htmlFor="find-email" className="field-label text-white/60">Email</label>
          <input id="find-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="field-input" />
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-xl bg-coral-500/20 px-4 py-2.5 text-sm text-white">{error}</p>}
      <button type="submit" disabled={busy} className="btn-coral mt-6 w-full">{busy ? "Searching…" : "Find booking"}</button>
      <button
        type="button"
        onClick={() => {
          setCode(SAMPLE_LOOKUP.code);
          setEmail(SAMPLE_LOOKUP.email);
        }}
        className="mt-4 w-full text-center text-xs text-white/60 underline-offset-2 hover:text-white hover:underline"
      >
        Try a sample booking ({SAMPLE_LOOKUP.code})
      </button>
    </form>
  );
}

function ProfilePanel() {
  const [profile, setProfile] = useState<GuestDetails>(emptyGuest);
  const [hasSaved, setHasSaved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const saved = loadGuestProfile();
    if (saved) {
      setProfile(saved);
      setHasSaved(true);
    }
  }, []);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateGuest(profile);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    saveGuestProfile(profile);
    setHasSaved(true);
    setMessage("Saved. We'll pre-fill these details next time you book.");
  };

  const fields: { key: keyof GuestDetails; label: string; type: string }[] = [
    { key: "firstName", label: "First name", type: "text" },
    { key: "lastName", label: "Last name", type: "text" },
    { key: "email", label: "Email", type: "email" },
    { key: "mobile", label: "Mobile", type: "tel" },
  ];

  return (
    <form onSubmit={save} className="rounded-[1.75rem] border border-sand-200 bg-white p-6 md:p-8" noValidate>
      <UserRound className="h-6 w-6 text-lagoon-600" aria-hidden="true" />
      <h2 className="mt-4 font-display text-2xl text-ocean-900">Guest profile</h2>
      <p className="mt-1 text-sm text-ink-soft">Saved on this device only and used to pre-fill bookings.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={`profile-${f.key}`} className="field-label">{f.label}</label>
            <input
              id={`profile-${f.key}`}
              type={f.type}
              value={profile[f.key] ?? ""}
              onChange={(e) => {
                setProfile({ ...profile, [f.key]: e.target.value });
                setMessage(null);
              }}
              aria-invalid={!!errors[f.key]}
              className={cn("field-input", errors[f.key] && "border-coral-500")}
            />
            {errors[f.key] && <p className="field-error">{errors[f.key]}</p>}
          </div>
        ))}
      </div>
      {message && <p role="status" className="mt-4 text-sm font-medium text-palm-700">{message}</p>}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" className="btn-ocean">Save details</button>
        {hasSaved && (
          <button
            type="button"
            className="btn-ghost-dark"
            onClick={() => {
              clearGuestProfile();
              setProfile(emptyGuest);
              setHasSaved(false);
              setErrors({});
              setMessage("Saved details removed from this device.");
            }}
          >
            Forget me
          </button>
        )}
      </div>
    </form>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState<BookingResponse[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [tab, setTab] = useState<Tab>("upcoming");

  useEffect(() => {
    getMyBookings().then(setBookings).catch(() => setLoadError(true));
  }, []);

  const grouped = useMemo(() => {
    const groups: Record<Tab, BookingResponse[]> = { upcoming: [], past: [], cancelled: [] };
    (bookings ?? []).forEach((b) => groups[groupOf(b)].push(b));
    groups.past.reverse();
    return groups;
  }, [bookings]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "upcoming", label: "Upcoming" },
    { id: "past", label: "Past" },
    { id: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="bg-shell pt-18">
      <section className="border-b border-sand-200 bg-sand-100">
        <div className="container-resort py-10 md:py-14">
          <p className="eyebrow">Your visits</p>
          <h1 className="display-lg mt-3 text-ocean-900">My Bookings</h1>
          <p className="mt-3 max-w-2xl text-ink-soft">Day passes, cabanas and stays booked in this browser. Review details, finish payment or cancel within the free-cancellation window.</p>
        </div>
      </section>

      <div className="container-resort grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_380px]">
        <section aria-labelledby="bookings-heading">
          <h2 id="bookings-heading" className="sr-only">Bookings</h2>
          <div role="tablist" aria-label="Booking status" className="flex gap-1 border-b border-sand-200">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={cn("relative px-4 py-3 text-sm font-bold transition-colors", tab === t.id ? "text-ocean-900" : "text-ink-soft hover:text-ocean-800")}
              >
                {t.label} <span className="font-medium text-ink-soft">{bookings ? grouped[t.id].length : ""}</span>
                {tab === t.id && <motion.span layoutId="bookings-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-coral-500" />}
              </button>
            ))}
          </div>

          <div className="mt-6" role="tabpanel">
            {loadError ? (
              <p className="rounded-2xl bg-coral-100 p-5 text-sm text-coral-600">We couldn't read bookings saved in this browser. Check that site storage is enabled.</p>
            ) : bookings === null ? (
              <ul className="space-y-3" aria-busy="true" aria-label="Loading bookings">
                {[0, 1].map((i) => (
                  <li key={i} className="h-[120px] animate-pulse rounded-2xl bg-sand-200/60" />
                ))}
              </ul>
            ) : grouped[tab].length === 0 ? (
              <div className="rounded-[1.75rem] border border-dashed border-sand-300 px-6 py-14 text-center">
                <p className="font-display text-2xl text-ocean-900">
                  {tab === "upcoming" ? "No upcoming visits yet." : tab === "past" ? "No past visits." : "No cancelled bookings."}
                </p>
                {tab === "upcoming" && (
                  <>
                    <p className="mt-2 text-ink-soft">The lagoon is waiting.</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                      <Link to="/booking?type=day-pass" className="btn-coral">Buy day passes</Link>
                      <Link to="/booking?type=stay" className="btn-ghost-dark">Plan a stay</Link>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <ul className="space-y-3">
                {grouped[tab].map((b) => (
                  <BookingListItem key={b.booking_code} booking={b} />
                ))}
              </ul>
            )}
          </div>
          <DemoNote className="mt-8">
            Dream Gate doesn't have guest accounts in this demonstration. Bookings are kept in this browser. To see one on another device, look it up with its reference and email within 7 days.
          </DemoNote>
        </section>

        <div className="space-y-6">
          <FindBooking />
          <ProfilePanel />
        </div>
      </div>
    </div>
  );
}

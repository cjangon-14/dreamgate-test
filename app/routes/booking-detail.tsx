import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Printer } from "lucide-react";
import type { Route } from "./+types/booking-detail";
import { cancelBooking, cancellationPolicy, effectiveStatus, getBookingByCode, type BookingResponse } from "~/api/bookings";
import { BookingFacts, QuoteTable, bookingPhotoId, dateLabel } from "~/components/booking/BookingRecord";
import { DemoNote } from "~/components/resort/primitives";
import { BOOKING_KIND_LABEL } from "~/lib/booking/types";
import { daysBetween, todayKey } from "~/lib/dates";
import { formatPHP, photoUrl, pluralize } from "~/lib/format";
import { cn } from "~/lib/utils";

export function meta({ params }: Route.MetaArgs) {
  return [{ title: `Booking ${params.code} — Dream Gate` }, { name: "robots", content: "noindex" }];
}

const METHOD_LABEL = { card: "Card (demo)", ewallet: "E-wallet (demo)", "pay-at-resort": "Pay at the resort" } as const;

export default function BookingDetail() {
  const { code = "" } = useParams();
  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState("loading");
    getBookingByCode(code)
      .then((b) => {
        setBooking(b);
        setState("ready");
      })
      .catch(() => setState("missing"));
  }, [code]);

  // Pick up a check-in made by staff while this page is open.
  const watching = !!booking?.manage_key && booking.status !== 2 && booking.slot_date <= todayKey();
  useEffect(() => {
    if (!watching) return;
    const update = () => {
      if (document.visibilityState === "visible") getBookingByCode(code).then(setBooking).catch(() => {});
    };
    const timer = setInterval(update, 15_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [code, watching]);

  if (state === "loading") {
    return (
      <div className="container-resort flex min-h-[70vh] items-center justify-center pt-18" role="status">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sand-200 border-t-lagoon-500" />
        <span className="sr-only">Loading booking…</span>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="container-resort min-h-[70vh] pt-36 pb-20">
        <p className="eyebrow">My Bookings</p>
        <h1 className="display-md mt-3 text-ocean-900">We couldn't find booking {code}.</h1>
        <p className="mt-3 max-w-lg text-ink-soft">Check the reference in your confirmation, or look it up with your email.</p>
        <Link to="/my-bookings#find" className="btn-ocean mt-8">Find a booking</Link>
      </div>
    );
  }

  const status = effectiveStatus(booking);
  const policy = cancellationPolicy(booking);
  const daysAway = daysBetween(todayKey(), booking.slot_date);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      setBooking(await cancelBooking(booking.booking_code));
      setConfirming(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel this booking.");
    } finally {
      setBusy(false);
    }
  };

  const arrival = booking.checked_in_at
    ? `Checked in at ${new Date(booking.checked_in_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`
    : dateLabel(booking);
  const timeline = [
    { label: "Booked", done: true, detail: new Date(booking.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) },
    {
      label: status === 2 ? "Cancelled" : "Payment",
      done: status !== 0,
      detail: status === 2 ? "Refund not applicable (demo)" : booking.payment_details.method ? METHOD_LABEL[booking.payment_details.method] : "Awaiting payment",
    },
    { label: booking.kind === "stay" ? "Check-in" : "Visit", done: status === 3 || !!booking.checked_in_at, detail: arrival },
  ];

  return (
    <div className="bg-shell pt-18">
      <section className="relative isolate overflow-hidden bg-ocean-900 text-white">
        <img src={photoUrl(bookingPhotoId(booking), 1800, 700)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ocean-950 via-ocean-950/80 to-ocean-950/30" />
        <div className="container-resort py-12 md:py-16">
          <Link to="/my-bookings" className="inline-flex items-center gap-1.5 text-sm font-bold text-white/80 hover:text-white print:hidden">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> My Bookings
          </Link>
          <p className="eyebrow mt-8 text-aqua-300">{BOOKING_KIND_LABEL[booking.kind]} · {booking.booking_code}</p>
          <h1 className="display-lg mt-3">{booking.title}</h1>
          <p className="mt-3 text-lg text-white/80">
            {dateLabel(booking)}
            {status !== 2 && status !== 3 && daysAway >= 0 && <> · {daysAway === 0 ? "Today!" : `in ${pluralize(daysAway, "day")}`}</>}
          </p>
        </div>
      </section>

      <div className="container-resort grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_400px]">
        <div className="space-y-10">
          <ol className="grid gap-4 sm:grid-cols-3" aria-label="Booking progress" aria-live="polite">
            {timeline.map((t, i) => (
              <li key={t.label} className={cn("rounded-2xl border p-5", t.done ? "border-lagoon-500/40 bg-foam" : "border-sand-200 bg-white")}>
                <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">Step {i + 1}</p>
                <p className="mt-1 font-display text-xl text-ocean-900">{t.label}</p>
                <p className="mt-1 text-sm text-ink-soft">{t.detail}</p>
              </li>
            ))}
          </ol>

          <section className="rounded-[1.75rem] border border-sand-200 bg-white p-6 md:p-8">
            <h2 className="font-display text-2xl text-ocean-900">Manage this booking</h2>
            <div className="mt-6 flex flex-wrap gap-3 print:hidden">
              {status === 0 && (
                <Link to={`/checkout?booking=${booking.booking_code}`} className="btn-coral">Complete payment · {formatPHP(booking.quote.total)}</Link>
              )}
              {policy.cancellable && !confirming && (
                <button type="button" onClick={() => setConfirming(true)} className="btn-ghost-dark">Cancel booking</button>
              )}
              <button type="button" onClick={() => window.print()} className="btn-ghost-dark"><Printer className="h-4 w-4" aria-hidden="true" /> Print</button>
            </div>
            <AnimatePresence>
              {confirming && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="mt-6 rounded-2xl border border-coral-500/40 bg-coral-100/60 p-5" role="alertdialog" aria-labelledby="cancel-title">
                    <p id="cancel-title" className="font-bold text-ocean-900">Cancel {booking.title} on {dateLabel(booking)}?</p>
                    <p className="mt-1 text-sm text-ink-soft">This can't be undone. You're within the free-cancellation window, so no charge applies.</p>
                    {error && <p role="alert" className="mt-3 text-sm font-medium text-coral-600">{error}</p>}
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button type="button" onClick={cancel} disabled={busy} className="btn-coral">{busy ? "Cancelling…" : "Yes, cancel booking"}</button>
                      <button type="button" onClick={() => setConfirming(false)} className="btn-ghost-dark">Keep booking</button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <p className="mt-6 text-sm text-ink-soft">
              {status === 2
                ? `Cancelled on ${new Date(booking.cancelled_at ?? booking.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`
                : status === 3
                  ? "This visit has passed. We hope you had a splashing time."
                  : booking.checked_in_at
                    ? "You're checked in. Enjoy your visit."
                  : policy.cancellable
                    ? `Free cancellation until ${policy.hours} hours before ${booking.kind === "stay" ? "check-in" : "your visit"}.`
                    : `The free-cancellation window (${policy.hours} hours) has passed. Contact the resort to make changes.`}
            </p>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div>
              <h2 className="eyebrow">Lead guest</h2>
              <p className="mt-2 font-display text-xl text-ocean-900">{booking.name}</p>
              <p className="text-sm text-ink-soft">{booking.email}</p>
              <p className="text-sm text-ink-soft">{booking.mobile_no}</p>
            </div>
            {booking.guest.specialRequests && (
              <div>
                <h2 className="eyebrow">Special requests</h2>
                <p className="mt-2 text-sm text-ink">{booking.guest.specialRequests}</p>
              </div>
            )}
          </section>

          <DemoNote>This is a demonstration booking. No payment has been taken and no reservation exists at a real resort.</DemoNote>
        </div>

        <aside className="h-fit rounded-[1.75rem] border border-sand-200 bg-white p-6 lg:sticky lg:top-28" aria-label="Booking summary">
          <BookingFacts booking={booking} />
          <QuoteTable booking={booking} />
        </aside>
      </div>
    </div>
  );
}

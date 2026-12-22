import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CreditCard, Smartphone, Store } from "lucide-react";
import { completeBookingPayment, getBookingByCode, type BookingResponse, type PaymentMethod } from "~/api/bookings";
import { OptionCard } from "~/components/booking/controls";
import { BookingFacts, QuoteTable } from "~/components/booking/BookingRecord";
import { DemoNote } from "~/components/resort/primitives";
import { formatPHP } from "~/lib/format";

export function meta() {
  return [{ title: "Checkout (demo) — Dream Gate" }, { name: "robots", content: "noindex" }];
}

const METHODS: { id: PaymentMethod; title: string; body: string; icon: typeof CreditCard }[] = [
  { id: "card", title: "Credit or debit card", body: "Would hand off to a secure card provider.", icon: CreditCard },
  { id: "ewallet", title: "E-wallet", body: "Would hand off to an e-wallet app.", icon: Smartphone },
  { id: "pay-at-resort", title: "Pay at the resort", body: "Reserve now and settle at check-in or the park gate.", icon: Store },
];

export default function Checkout() {
  const [params] = useSearchParams();
  const code = params.get("booking") ?? "";
  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [processing, setProcessing] = useState(false);
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    if (!code) {
      setLoading(false);
      return;
    }
    getBookingByCode(code)
      .then(setBooking)
      .catch(() => setError("We couldn't find that booking."))
      .finally(() => setLoading(false));
  }, [code]);

  const pay = async () => {
    if (!booking) return;
    setProcessing(true);
    setError(null);
    try {
      await new Promise((r) => setTimeout(r, 900)); // brief pause so the state change is perceivable
      setBooking(await completeBookingPayment(booking.booking_code, method));
      setJustPaid(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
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
        <p className="eyebrow">Checkout</p>
        <h1 className="display-md mt-3 text-ocean-900">{error ?? "No booking selected."}</h1>
        <p className="mt-3 text-ink-soft">Start a new booking, or find an existing one in My Bookings.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/booking" className="btn-coral">Book a visit</Link>
          <Link to="/my-bookings" className="btn-ghost-dark">My Bookings</Link>
        </div>
      </div>
    );
  }

  const confirmed = booking.status === 1;
  const cancelled = booking.status === 2;

  return (
    <div className="bg-shell pt-18">
      <div className="container-resort grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_400px]">
        <div>
          <AnimatePresence mode="wait">
            {confirmed ? (
              <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
                <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", delay: 0.1 }}>
                  <CheckCircle2 className="h-14 w-14 text-palm-600" aria-hidden="true" />
                </motion.div>
                <p className="eyebrow mt-6">{justPaid ? "Booking confirmed" : "Already confirmed"}</p>
                <h1 className="display-lg mt-3 text-ocean-900">See you at the lagoon, {booking.guest.firstName}.</h1>
                <p className="mt-4 max-w-xl text-lg text-ink-soft">
                  Your booking reference is <strong className="font-mono text-ocean-900">{booking.booking_code}</strong>.
                  {booking.payment_details.method === "pay-at-resort"
                    ? " Your reservation is held and the balance is payable on arrival."
                    : " Payment is recorded as received (demonstration)."}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link to={`/my-bookings/${booking.booking_code}`} className="btn-ocean">View booking</Link>
                  <Link to="/my-bookings" className="btn-ghost-dark">All my bookings</Link>
                </div>
                <DemoNote className="mt-10 max-w-xl">
                  In a live system a confirmation email would be sent to {booking.email}. Your name and phone number stay in this browser. The demo staff console shows only your initials and what you booked, for up to 7 days.
                </DemoNote>
              </motion.div>
            ) : cancelled ? (
              <motion.div key="cancelled" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <p className="eyebrow">Checkout</p>
                <h1 className="display-md mt-3 text-ocean-900">This booking was cancelled.</h1>
                <Link to="/booking" className="btn-coral mt-8">Start a new booking</Link>
              </motion.div>
            ) : (
              <motion.div key="pay" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <p className="eyebrow">Step 4 · Payment</p>
                <h1 className="display-lg mt-3 text-ocean-900">Almost there.</h1>
                <p className="mt-3 max-w-xl text-ink-soft">
                  Your booking <strong className="font-mono text-ocean-900">{booking.booking_code}</strong> is held for 24 hours. Choose how you'd like to pay.
                </p>
                <div className="mt-6 max-w-xl rounded-2xl border-2 border-dashed border-coral-500/50 bg-coral-100/50 px-5 py-4 text-sm text-ocean-900">
                  <strong>Demo checkout.</strong> No payment is processed and no card or wallet details are requested. Choosing a method only updates the booking's status.
                </div>
                <fieldset className="mt-8 max-w-xl">
                  <legend className="field-label">Payment method</legend>
                  <div className="grid gap-3">
                    {METHODS.map(({ id, title, body, icon: Icon }) => (
                      <OptionCard key={id} name="method" value={id} checked={method === id} onSelect={() => setMethod(id)}>
                        <span className="flex items-start gap-4">
                          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-lagoon-600" aria-hidden="true" />
                          <span>
                            <span className="block font-bold text-ocean-900">{title}</span>
                            <span className="block text-sm text-ink-soft">{body}</span>
                          </span>
                        </span>
                      </OptionCard>
                    ))}
                  </div>
                </fieldset>
                {error && <p role="alert" className="mt-4 max-w-xl rounded-xl bg-coral-100 px-4 py-3 text-sm text-coral-600">{error}</p>}
                <button type="button" onClick={pay} disabled={processing} className="btn-coral mt-8 w-full max-w-xl py-4 sm:w-auto sm:px-10">
                  {processing
                    ? "Confirming…"
                    : method === "pay-at-resort"
                      ? "Reserve and pay on arrival"
                      : `Confirm demo payment of ${formatPHP(booking.quote.total)}`}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="h-fit rounded-[1.75rem] border border-sand-200 bg-white p-6 lg:sticky lg:top-28" aria-label="Order summary">
          <BookingFacts booking={booking} />
          <QuoteTable booking={booking} />
        </aside>
      </div>
    </div>
  );
}

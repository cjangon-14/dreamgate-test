import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BedDouble, Sun, Tent } from "lucide-react";
import type { Route } from "./+types/booking";
import { getBookingCatalog } from "~/api/resort";
import { createBooking } from "~/api/bookings";
import { kindFromParams, selectionsFromParams, type Selections } from "~/components/booking/initialState";
import { CabanaStep, DayPassStep, StayStep } from "~/components/booking/SelectionSteps";
import { BookingSummary, GuestStep, MobileSummaryBar, ReviewStep, STEPS, StepIndicator } from "~/components/booking/FlowParts";
import { quoteBooking } from "~/lib/booking/pricing";
import type { BookingKind, GuestDetails } from "~/lib/booking/types";
import { validateGuest, validateSelection, type FieldErrors } from "~/lib/booking/validation";
import { emptyGuest, loadGuestProfile, saveGuestProfile } from "~/lib/profile";
import { cn } from "~/lib/utils";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Book your visit — Dream Gate" },
    { name: "description", content: "Book day passes, reserve a cabana or plan a resort stay at Dream Gate Waterpark & Resort." },
  ];
}

export async function loader() {
  return { catalog: await getBookingCatalog() };
}

const KIND_TABS: { id: BookingKind; label: string; hint: string; icon: typeof Sun }[] = [
  { id: "day-pass", label: "Day Pass", hint: "Slides, pools & river", icon: Sun },
  { id: "cabana", label: "Cabana", hint: "Your own shaded base", icon: Tent },
  { id: "stay", label: "Resort Stay", hint: "Rooms with park access", icon: BedDouble },
];

/** Errors that describe availability are useful before the guest presses Continue. */
const ALWAYS_VISIBLE = ["roomId", "cabanaId", "rooms"];

export default function Booking({ loaderData }: Route.ComponentProps) {
  const { catalog } = loaderData;
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const topRef = useRef<HTMLDivElement>(null);

  const [kind, setKind] = useState<BookingKind>(() => kindFromParams(params));
  const [selections, setSelections] = useState<Selections>(() => selectionsFromParams(params, catalog));
  const [step, setStep] = useState(0);
  const [attempted, setAttempted] = useState<Record<number, boolean>>({});
  const [guest, setGuest] = useState<GuestDetails>(emptyGuest);
  const [saveProfile, setSaveProfile] = useState(true);
  const [acknowledged, setAcknowledged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>();

  // Pre-fill the lead guest from the profile saved on this device.
  useEffect(() => {
    const profile = loadGuestProfile();
    if (profile) setGuest((g) => (g.firstName || g.email ? g : profile));
  }, []);

  // Follow in-app links to /booking?type=… while already on this page.
  useEffect(() => {
    const next = kindFromParams(params);
    if (params.has("type") && next !== kind) {
      setKind(next);
      setSelections(selectionsFromParams(params, catalog));
      setStep(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const selection = selections[kind];
  const quote = useMemo(() => quoteBooking(selection, catalog), [selection, catalog]);
  const selectionErrors = useMemo(() => validateSelection(selection, catalog), [selection, catalog]);
  const guestErrors = useMemo(() => validateGuest(guest), [guest]);
  const stepErrors: FieldErrors =
    step === 0 ? selectionErrors : step === 1 ? guestErrors : acknowledged ? {} : { acknowledged: "Please tick the box to confirm." };

  const visibleErrors: FieldErrors = attempted[step]
    ? stepErrors
    : Object.fromEntries(Object.entries(stepErrors).filter(([key]) => ALWAYS_VISIBLE.includes(key)));

  const scrollToTop = () => {
    const el = topRef.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({ top: y, behavior: "smooth" });
  };

  const changeKind = (next: BookingKind) => {
    if (next === kind) return;
    setKind(next);
    setStep(0);
    setAttempted({});
    setSubmitError(undefined);
    const nextParams = new URLSearchParams({ type: next });
    setParams(nextParams, { replace: true, preventScrollReset: true });
  };

  const updateSelection = <K extends BookingKind>(k: K) => (value: Selections[K]) =>
    setSelections((prev) => ({ ...prev, [k]: value }));

  const confirm = async () => {
    setSubmitting(true);
    setSubmitError(undefined);
    try {
      const booking = await createBooking({ selection, guest: { ...guest, email: guest.email.trim() } });
      if (saveProfile) saveGuestProfile(guest);
      navigate(`/checkout?booking=${encodeURIComponent(booking.booking_code)}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We couldn't create your booking. Please try again.");
      setSubmitting(false);
    }
  };

  const next = () => {
    const keys = Object.keys(stepErrors);
    if (keys.length > 0) {
      setAttempted((a) => ({ ...a, [step]: true }));
      document.getElementById(`field-${keys[0]}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step === STEPS.length - 1) {
      void confirm();
      return;
    }
    setStep((s) => s + 1);
    scrollToTop();
  };

  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    scrollToTop();
  };

  const actionLabel = step === STEPS.length - 1 ? (submitting ? "Creating booking…" : "Confirm booking") : "Continue";

  return (
    <div className="bg-shell pt-18">
      <section className="border-b border-sand-200 bg-sand-100">
        <div className="container-resort py-10 md:py-14">
          <p className="eyebrow">Plan your visit</p>
          <h1 className="display-lg mt-3 text-ocean-900">What kind of escape?</h1>
          <div role="tablist" aria-label="Booking type" className="mt-8 grid gap-2 sm:grid-cols-3">
            {KIND_TABS.map(({ id, label, hint, icon: Icon }) => {
              const active = id === kind;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => changeKind(id)}
                  className={cn(
                    "relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors",
                    active ? "border-ocean-800 text-white" : "border-sand-300 bg-white/60 text-ocean-900 hover:border-ocean-800/40 hover:bg-white",
                  )}
                >
                  {active && <motion.span layoutId="kind-tab" className="absolute inset-0 rounded-2xl bg-ocean-800" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                  <span className={cn("relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full", active ? "bg-white/15" : "bg-foam text-lagoon-600")}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="relative">
                    <span className="block font-bold">{label}</span>
                    <span className={cn("block text-sm", active ? "text-white/70" : "text-ink-soft")}>{hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div ref={topRef} className="container-resort grid gap-12 py-10 pb-36 md:py-14 lg:grid-cols-[1fr_380px] lg:pb-20">
        <div className="min-w-0">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <StepIndicator step={step} />
            {step > 0 && (
              <button type="button" onClick={back} className="inline-flex items-center gap-1.5 text-sm font-bold text-ocean-800 hover:text-coral-600">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
              </button>
            )}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${kind}-${step}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && kind === "day-pass" && <DayPassStep value={selections["day-pass"]} onChange={updateSelection("day-pass")} catalog={catalog} errors={visibleErrors} />}
              {step === 0 && kind === "cabana" && <CabanaStep value={selections.cabana} onChange={updateSelection("cabana")} catalog={catalog} errors={visibleErrors} />}
              {step === 0 && kind === "stay" && <StayStep value={selections.stay} onChange={updateSelection("stay")} catalog={catalog} errors={visibleErrors} />}
              {step === 1 && <GuestStep guest={guest} onChange={setGuest} errors={visibleErrors} saveProfile={saveProfile} onSaveProfileChange={setSaveProfile} />}
              {step === 2 && (
                <ReviewStep
                  selection={selection}
                  guest={guest}
                  catalog={catalog}
                  quote={quote}
                  acknowledged={acknowledged}
                  onAcknowledgedChange={setAcknowledged}
                  error={submitError ?? visibleErrors.acknowledged}
                  onEdit={(s) => {
                    setStep(s);
                    scrollToTop();
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="mt-12 hidden items-center justify-between border-t border-sand-200 pt-8 lg:flex">
            {step > 0 ? (
              <button type="button" onClick={back} className="btn-ghost-dark">Back</button>
            ) : (
              <span />
            )}
            <button type="button" onClick={next} disabled={submitting} className="btn-coral px-10 py-3.5">
              {actionLabel}
            </button>
          </div>
        </div>

        <div className="hidden lg:block">
          <BookingSummary selection={selection} catalog={catalog} quote={quote} />
        </div>
      </div>

      <MobileSummaryBar selection={selection} catalog={catalog} quote={quote} actionLabel={actionLabel} onAction={next} busy={submitting} />
    </div>
  );
}

import { Check, ChevronUp } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { BookingCatalog } from "~/api/resort";
import { DemoNote } from "~/components/resort/primitives";
import { describeSelection } from "~/lib/booking/describe";
import type { BookingKind, BookingSelection, GuestDetails, Quote } from "~/lib/booking/types";
import { BOOKING_KIND_LABEL } from "~/lib/booking/types";
import type { FieldErrors } from "~/lib/booking/validation";
import { formatPHP } from "~/lib/format";
import { cn } from "~/lib/utils";
import { StepSection } from "./controls";

export const STEPS = ["Your plans", "Guest details", "Review"] as const;

export function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2 text-sm" aria-label="Booking progress">
      {STEPS.map((label, i) => {
        const state = i < step ? "done" : i === step ? "current" : "todo";
        return (
          <li key={label} className="flex items-center gap-2" aria-current={state === "current" ? "step" : undefined}>
            <span
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors",
                state === "done" && "bg-lagoon-500 text-white",
                state === "current" && "bg-ocean-800 text-white",
                state === "todo" && "border border-sand-300 text-ink-soft",
              )}
            >
              {state === "done" ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn("hidden sm:inline", state === "current" ? "font-bold text-ocean-900" : "text-ink-soft")}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-sand-300 sm:w-10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

const guestFields: { key: keyof GuestDetails; label: string; type: string; autoComplete: string; placeholder?: string; half?: boolean }[] = [
  { key: "firstName", label: "First name", type: "text", autoComplete: "given-name", half: true },
  { key: "lastName", label: "Last name", type: "text", autoComplete: "family-name", half: true },
  { key: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com", half: true },
  { key: "mobile", label: "Mobile number", type: "tel", autoComplete: "tel", placeholder: "+63 917 123 4567", half: true },
];

export function GuestStep({
  guest,
  onChange,
  errors,
  saveProfile,
  onSaveProfileChange,
}: {
  guest: GuestDetails;
  onChange: (guest: GuestDetails) => void;
  errors: FieldErrors;
  saveProfile: boolean;
  onSaveProfileChange: (save: boolean) => void;
}) {
  return (
    <StepSection title="Lead guest" description="We'll send the confirmation to this person. Everyone else can be added on arrival.">
      <div className="grid gap-5 sm:grid-cols-2">
        {guestFields.map((f) => (
          <div key={f.key} id={`field-${f.key}`} className={cn("scroll-mt-32", !f.half && "sm:col-span-2")}>
            <label htmlFor={`guest-${f.key}`} className="field-label">{f.label}</label>
            <input
              id={`guest-${f.key}`}
              type={f.type}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              value={guest[f.key] ?? ""}
              onChange={(e) => onChange({ ...guest, [f.key]: e.target.value })}
              aria-invalid={!!errors[f.key]}
              aria-describedby={errors[f.key] ? `guest-${f.key}-error` : undefined}
              className={cn("field-input", errors[f.key] && "border-coral-500")}
            />
            {errors[f.key] && <p id={`guest-${f.key}-error`} className="field-error">{errors[f.key]}</p>}
          </div>
        ))}
        <div className="sm:col-span-2" id="field-specialRequests">
          <label htmlFor="guest-requests" className="field-label">Special requests <span className="normal-case tracking-normal text-ink-soft/70">(optional)</span></label>
          <textarea
            id="guest-requests"
            rows={3}
            value={guest.specialRequests ?? ""}
            onChange={(e) => onChange({ ...guest, specialRequests: e.target.value })}
            placeholder="Celebrating something? Need an accessible room or a high chair?"
            className={cn("field-input resize-y", errors.specialRequests && "border-coral-500")}
          />
          {errors.specialRequests && <p className="field-error">{errors.specialRequests}</p>}
        </div>
      </div>
      <label className="mt-6 flex cursor-pointer items-center gap-3 text-sm text-ink">
        <input type="checkbox" checked={saveProfile} onChange={(e) => onSaveProfileChange(e.target.checked)} className="h-5 w-5 accent-ocean-800" />
        Remember these details on this device for next time
      </label>
    </StepSection>
  );
}

export function ReviewStep({
  selection,
  guest,
  catalog,
  quote,
  acknowledged,
  onAcknowledgedChange,
  error,
  onEdit,
}: {
  selection: BookingSelection;
  guest: GuestDetails;
  catalog: BookingCatalog;
  quote: Quote;
  acknowledged: boolean;
  onAcknowledgedChange: (v: boolean) => void;
  error?: string;
  onEdit: (step: number) => void;
}) {
  const { title, facts } = describeSelection(selection, catalog);
  const policy = selection.kind === "stay"
    ? "Free cancellation up to 72 hours before check-in."
    : "Free cancellation up to 48 hours before your visit.";
  return (
    <div className="space-y-8">
      <StepSection title="Check everything looks right">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-sand-300 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">{BOOKING_KIND_LABEL[selection.kind]}</p>
                <p className="mt-1 font-display text-2xl text-ocean-900">{title}</p>
              </div>
              <button type="button" onClick={() => onEdit(0)} className="text-sm font-bold text-lagoon-600 hover:underline">Edit</button>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              {facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-4"><dt className="text-ink-soft">{f.label}</dt><dd className="text-right font-medium">{f.value}</dd></div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border border-sand-300 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Lead guest</p>
                <p className="mt-1 font-display text-2xl text-ocean-900">{guest.firstName} {guest.lastName}</p>
              </div>
              <button type="button" onClick={() => onEdit(1)} className="text-sm font-bold text-lagoon-600 hover:underline">Edit</button>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-ink-soft">Email</dt><dd className="break-all text-right font-medium">{guest.email}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink-soft">Mobile</dt><dd className="text-right font-medium">{guest.mobile}</dd></div>
              {guest.specialRequests && <div><dt className="text-ink-soft">Requests</dt><dd className="mt-1 font-medium">{guest.specialRequests}</dd></div>}
            </dl>
          </div>
        </div>
      </StepSection>
      <div className="rounded-2xl bg-foam p-5 text-sm">
        <p className="font-bold text-ocean-900">Cancellation policy</p>
        <p className="mt-1 text-ink-soft">{policy} Manage or cancel from My Bookings. Total due: <strong className="text-ocean-900">{formatPHP(quote.total)}</strong>.</p>
      </div>
      <label id="field-acknowledged" className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" checked={acknowledged} onChange={(e) => onAcknowledgedChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-ocean-800" />
        <span>I've read the cancellation policy and understand this is a <strong>demonstration booking</strong>. No payment will be taken.</span>
      </label>
      {error && <p role="alert" className="rounded-xl bg-coral-100 px-4 py-3 text-sm font-medium text-coral-600">{error}</p>}
    </div>
  );
}

function SummaryBody({ kind, title, facts, quote }: { kind: BookingKind; title: string; facts: { label: string; value: string }[]; quote: Quote }) {
  return (
    <>
      <p className="eyebrow">{BOOKING_KIND_LABEL[kind]}</p>
      <p className="mt-1 font-display text-2xl text-ocean-900">{title}</p>
      <dl className="mt-4 space-y-1.5 text-sm">
        {facts.map((f) => (
          <div key={f.label} className="flex justify-between gap-4"><dt className="text-ink-soft">{f.label}</dt><dd className="text-right font-medium">{f.value}</dd></div>
        ))}
      </dl>
      <div className="mt-5 border-t border-dashed border-sand-300 pt-4">
        {quote.lines.length === 0 ? (
          <p className="text-sm text-ink-soft">Choose your options to see a price.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {quote.lines.map((line, i) => (
              <li key={`${line.label}-${i}`} className="flex justify-between gap-4">
                <span>
                  <span className={cn("block", line.type === "discount" && "font-bold text-palm-700")}>{line.label}</span>
                  {line.detail && <span className="block text-xs text-ink-soft">{line.detail}</span>}
                </span>
                <span className={cn("shrink-0 tabular-nums", line.type === "discount" && "font-bold text-palm-700", line.type === "included" && "text-ink-soft")}>
                  {line.type === "discount" ? `−${formatPHP(line.amount)}` : line.type === "included" ? "Included" : formatPHP(line.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between border-t border-sand-300 pt-4">
        <span className="font-bold">Total</span>
        <motion.span key={quote.total} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl text-ocean-900 tabular-nums">
          {formatPHP(quote.total)}
        </motion.span>
      </div>
      <p className="mt-1 text-right text-xs text-ink-soft">Sample prices, VAT included</p>
    </>
  );
}

export function BookingSummary({ selection, catalog, quote }: { selection: BookingSelection; catalog: BookingCatalog; quote: Quote }) {
  const { title, facts } = describeSelection(selection, catalog);
  return (
    <aside className="sticky top-28 rounded-[1.75rem] border border-sand-200 bg-white p-6 shadow-[0_30px_60px_-40px_rgba(4,32,43,0.35)]" aria-label="Booking summary">
      <SummaryBody kind={selection.kind} title={title} facts={facts} quote={quote} />
      <DemoNote className="mt-5">Demonstration booking. No payment is taken. Your name and phone number stay in this browser. The demo staff console shows only your initials and what you booked, for up to 7 days.</DemoNote>
    </aside>
  );
}

/** Fixed bottom bar for small screens with an expandable summary. */
export function MobileSummaryBar({
  selection,
  catalog,
  quote,
  actionLabel,
  onAction,
  busy,
}: {
  selection: BookingSelection;
  catalog: BookingCatalog;
  quote: Quote;
  actionLabel: string;
  onAction: () => void;
  busy?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { title, facts } = describeSelection(selection, catalog);
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
            className="max-h-[65vh] overflow-y-auto rounded-t-3xl border-t border-sand-200 bg-white px-5 pt-5 pb-28 shadow-2xl"
          >
            <SummaryBody kind={selection.kind} title={title} facts={facts} quote={quote} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 border-t border-sand-200 bg-white/95 px-5 py-3 backdrop-blur-md">
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex flex-1 items-center gap-2 text-left">
          <span>
            <span className="block text-xs text-ink-soft">Total</span>
            <span className="block font-display text-xl text-ocean-900 tabular-nums">{formatPHP(quote.total)}</span>
          </span>
          <ChevronUp className={cn("h-4 w-4 text-ink-soft transition-transform", open && "rotate-180")} aria-hidden="true" />
          <span className="sr-only">{open ? "Hide" : "Show"} booking summary</span>
        </button>
        <button type="button" onClick={onAction} disabled={busy} className="btn-coral px-6">
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

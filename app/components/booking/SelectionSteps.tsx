import { BedDouble, Maximize2, Users } from "lucide-react";
import type { BookingCatalog } from "~/api/resort";
import { DateField, DateRangeField } from "~/components/resort/DateField";
import { ResortPhoto, Stepper } from "~/components/resort/primitives";
import { cabanaRemaining, parkDemand, roomRemaining } from "~/lib/booking/availability";
import type { CabanaSelection, DayPassSelection, StaySelection } from "~/lib/booking/types";
import { CABANA_SLOT_LABEL } from "~/lib/booking/types";
import { MAX_DAY_PASS_GUESTS, MAX_ROOMS, type FieldErrors } from "~/lib/booking/validation";
import { daysBetween, isMidweek } from "~/lib/dates";
import { formatPHP, pluralize } from "~/lib/format";
import { cn } from "~/lib/utils";
import type { CabanaSlot } from "~/types";
import { AddOnList, InlineError, OptionCard, StepSection } from "./controls";

const DEMAND_LABEL = { quiet: "Quieter day expected", moderate: "Moderate crowds expected", busy: "Busy day — Express recommended" };

function Availability({ left, total }: { left: number; total: number }) {
  if (left === 0) return <span className="text-xs font-bold text-coral-600">Fully booked</span>;
  if (left <= Math.max(2, Math.floor(total * 0.2))) return <span className="text-xs font-bold text-coral-600">Only {left} left</span>;
  return <span className="text-xs font-bold text-palm-600">Available</span>;
}

// ─── Day pass ──────────────────────────────────────────────────────────────

export function DayPassStep({
  value,
  onChange,
  catalog,
  errors,
}: {
  value: DayPassSelection;
  onChange: (next: DayPassSelection) => void;
  catalog: BookingCatalog;
  errors: FieldErrors;
}) {
  const set = (patch: Partial<DayPassSelection>) => onChange({ ...value, ...patch });
  const paying = value.adults + value.children;
  return (
    <div className="space-y-10">
      <StepSection id="field-date" title="When are you visiting?">
        <div className="max-w-md">
          <DateField
            id="daypass-date"
            label="Visit date"
            value={value.date}
            onChange={(date) => set({ date })}
            error={errors.date}
            footnote={(date) => (
              <span>
                {DEMAND_LABEL[parkDemand(date)]} (sample forecast)
                {isMidweek(date) && <strong className="ml-1 text-palm-700">· Weekday Splash: 15% off</strong>}
              </span>
            )}
          />
        </div>
      </StepSection>

      <StepSection id="field-ticketTypeId" title="Choose your ticket">
        <div className="grid gap-3 md:grid-cols-3">
          {catalog.ticketTypes.map((t) => (
            <OptionCard key={t.id} name="ticket" value={t.id} checked={value.ticketTypeId === t.id} onSelect={() => set({ ticketTypeId: t.id })}>
              {t.popular && <span className="mb-2 inline-block rounded-full bg-coral-100 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-coral-600">Most popular</span>}
              <span className="block font-display text-xl text-ocean-900">{t.name}</span>
              <span className="block text-xs text-ink-soft">{t.hours}</span>
              <span className="mt-3 block text-sm text-ink-soft">{t.description}</span>
              <span className="mt-3 block text-sm">
                <strong className="text-ocean-900">{formatPHP(t.adultPrice)}</strong> adult · <strong className="text-ocean-900">{formatPHP(t.childPrice)}</strong> child
              </span>
              <ul className="mt-3 space-y-1 border-t border-sand-200 pt-3 text-xs text-ink-soft">
                {t.perks.map((p) => <li key={p}>• {p}</li>)}
              </ul>
            </OptionCard>
          ))}
        </div>
        <InlineError message={errors.ticketTypeId} />
      </StepSection>

      <StepSection id="field-guests" title="Who's coming?" description={`Up to ${MAX_DAY_PASS_GUESTS} paying guests per online booking.`}>
        <div className="max-w-lg divide-y divide-sand-200 rounded-2xl border border-sand-300 bg-white px-4">
          <Stepper label="Adults" hint="Ages 12+" value={value.adults} min={1} max={MAX_DAY_PASS_GUESTS} onChange={(adults) => set({ adults })} />
          <Stepper label="Children" hint="Ages 3–11" value={value.children} min={0} max={MAX_DAY_PASS_GUESTS - 1} onChange={(children) => set({ children })} />
          <Stepper label="Infants" hint="Under 3 · free" value={value.infants} min={0} max={6} onChange={(infants) => set({ infants })} />
        </div>
        <InlineError message={errors.guests} />
      </StepSection>

      <StepSection title="Make it easier" description="Optional extras, collected on arrival.">
        <AddOnList addOns={catalog.addOns.filter((a) => a.appliesTo.includes("day-pass"))} value={value.addOns} guests={paying} onChange={(addOns) => set({ addOns })} />
      </StepSection>
    </div>
  );
}

// ─── Cabana ────────────────────────────────────────────────────────────────

export function CabanaStep({
  value,
  onChange,
  catalog,
  errors,
}: {
  value: CabanaSelection;
  onChange: (next: CabanaSelection) => void;
  catalog: BookingCatalog;
  errors: FieldErrors;
}) {
  const set = (patch: Partial<CabanaSelection>) => onChange({ ...value, ...patch });
  const cabana = catalog.cabanas.find((c) => c.id === value.cabanaId);
  const pass = catalog.ticketTypes.find((t) => t.id === "standard");
  const passTotal = pass ? value.adults * pass.adultPrice + value.children * pass.childPrice : 0;

  return (
    <div className="space-y-10">
      <StepSection id="field-date" title="Pick a date">
        <div className="max-w-md">
          <DateField id="cabana-date" label="Reservation date" value={value.date} onChange={(date) => set({ date })} error={errors.date} />
        </div>
      </StepSection>

      <StepSection id="field-slot" title="Morning, afternoon or all day?">
        <div className="grid gap-3 sm:grid-cols-3">
          {(Object.keys(CABANA_SLOT_LABEL) as CabanaSlot[]).map((slot) => {
            const [label, time] = CABANA_SLOT_LABEL[slot].split(" · ");
            return (
              <OptionCard key={slot} name="slot" value={slot} checked={value.slot === slot} onSelect={() => set({ slot })}>
                <span className="block font-bold text-ocean-900">{label}</span>
                <span className="block text-sm text-ink-soft">{time}</span>
                {cabana && <span className="mt-2 block text-sm font-bold text-ocean-800">{formatPHP(cabana.prices[slot])}</span>}
              </OptionCard>
            );
          })}
        </div>
      </StepSection>

      <StepSection id="field-cabanaId" title="Choose your cabana" description={value.date ? "Availability shown for your date and time (sample data)." : "Pick a date to see availability."}>
        <div className="grid gap-3">
          {catalog.cabanas.map((c) => {
            const left = cabanaRemaining(c, value.date, value.slot);
            const full = !!value.date && left === 0;
            return (
              <OptionCard key={c.id} name="cabana" value={c.id} checked={value.cabanaId === c.id} onSelect={() => set({ cabanaId: c.id })} disabled={full} className="p-3">
                <span className="grid grid-cols-[88px_1fr] items-center gap-4 sm:grid-cols-[120px_1fr]">
                  <span className="block aspect-square overflow-hidden rounded-xl">
                    <ResortPhoto photo={c.photo} ratio={1} sizes="120px" />
                  </span>
                  <span className="block">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-display text-xl text-ocean-900">{c.name}</span>
                      {value.date && <Availability left={left} total={c.inventory} />}
                    </span>
                    <span className="block text-sm text-ink-soft">{c.location} · up to {c.maxGuests} guests</span>
                    <span className="mt-1 hidden text-sm text-ink-soft sm:block">{c.inclusions.slice(0, 3).join(" · ")}</span>
                    <span className="mt-1 block text-sm font-bold text-ocean-800">{formatPHP(c.prices[value.slot])}</span>
                  </span>
                </span>
              </OptionCard>
            );
          })}
        </div>
        <InlineError message={errors.cabanaId} />
      </StepSection>

      <StepSection id="field-guests" title="Guests" description={cabana ? `${cabana.name} seats up to ${cabana.maxGuests}.` : undefined}>
        <div className="max-w-lg divide-y divide-sand-200 rounded-2xl border border-sand-300 bg-white px-4">
          <Stepper label="Adults" hint="Ages 12+" value={value.adults} min={1} max={10} onChange={(adults) => set({ adults })} />
          <Stepper label="Children" hint="Ages 3–11" value={value.children} min={0} max={9} onChange={(children) => set({ children })} />
        </div>
        <InlineError message={errors.guests} />
        <label className="mt-4 flex max-w-lg cursor-pointer items-start gap-3 rounded-2xl bg-foam p-4">
          <input type="checkbox" checked={value.includePasses} onChange={(e) => set({ includePasses: e.target.checked })} className="mt-1 h-5 w-5 shrink-0 accent-ocean-800" />
          <span className="text-sm">
            <strong className="block text-ocean-900">Add Day Passes for all guests ({formatPHP(passTotal)})</strong>
            <span className="text-ink-soft">Cabanas don't include park admission. Leave this unticked if your group already has passes or is staying at the resort.</span>
          </span>
        </label>
      </StepSection>

      <StepSection title="Cabana extras">
        <AddOnList addOns={catalog.addOns.filter((a) => a.appliesTo.includes("cabana"))} value={value.addOns} guests={value.adults + value.children} onChange={(addOns) => set({ addOns })} />
      </StepSection>
    </div>
  );
}

// ─── Stay ──────────────────────────────────────────────────────────────────

export function StayStep({
  value,
  onChange,
  catalog,
  errors,
}: {
  value: StaySelection;
  onChange: (next: StaySelection) => void;
  catalog: BookingCatalog;
  errors: FieldErrors;
}) {
  const set = (patch: Partial<StaySelection>) => onChange({ ...value, ...patch });
  const nights = daysBetween(value.checkIn, value.checkOut);
  const hasDates = nights > 0;
  const guests = value.adults + value.children;

  return (
    <div className="space-y-10">
      <StepSection id="field-checkIn" title="When are you staying?" description="Waterpark access is included from check-in day to check-out day.">
        <div className="max-w-lg">
          <DateRangeField
            id="stay-dates"
            checkIn={value.checkIn}
            checkOut={value.checkOut}
            onChange={(range) => set(range)}
            errors={{ checkIn: errors.checkIn, checkOut: errors.checkOut }}
          />
          {hasDates && !errors.checkIn && !errors.checkOut && (
            <p className="mt-2 text-sm text-ink-soft">
              {pluralize(nights, "night")}
              {nights >= 3 && <strong className="ml-1 text-palm-700">· Stay a Little Longer: 10% off your room</strong>}
            </p>
          )}
        </div>
      </StepSection>

      <StepSection id="field-guests" title="Rooms and guests">
        <div className="max-w-lg divide-y divide-sand-200 rounded-2xl border border-sand-300 bg-white px-4">
          <Stepper label="Rooms" value={value.rooms} min={1} max={MAX_ROOMS} onChange={(rooms) => set({ rooms })} />
          <Stepper label="Adults" hint="Ages 12+" value={value.adults} min={1} max={16} onChange={(adults) => set({ adults })} />
          <Stepper label="Children" hint="Ages 0–11" value={value.children} min={0} max={12} onChange={(children) => set({ children })} />
        </div>
        <InlineError message={errors.guests ?? errors.rooms} />
      </StepSection>

      <StepSection id="field-roomId" title="Choose your room" description={hasDates ? "Availability shown for your dates (sample data)." : "Add dates to see availability."}>
        <div className="grid gap-3">
          {catalog.rooms.map((room) => {
            const left = roomRemaining(room, value.checkIn, value.checkOut);
            const soldOut = hasDates && left === 0;
            const fits = guests <= room.maxGuests * value.rooms && value.adults <= room.maxAdults * value.rooms;
            return (
              <OptionCard key={room.id} name="room" value={room.id} checked={value.roomId === room.id} onSelect={() => set({ roomId: room.id })} disabled={soldOut} className="p-3">
                <span className="grid grid-cols-[96px_1fr] gap-4 sm:grid-cols-[160px_1fr]">
                  <span className="block aspect-[4/3] overflow-hidden rounded-xl">
                    <ResortPhoto photo={room.photos[0]} ratio={0.75} sizes="160px" />
                  </span>
                  <span className="block">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-display text-xl text-ocean-900">{room.name}</span>
                      {hasDates && <Availability left={left} total={room.inventory} />}
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                      <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" aria-hidden="true" />Sleeps {room.maxGuests}</span>
                      <span className="inline-flex items-center gap-1"><BedDouble className="h-3.5 w-3.5" aria-hidden="true" />{room.beds}</span>
                      <span className="inline-flex items-center gap-1"><Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />{room.sizeSqm} m²</span>
                    </span>
                    <span className="mt-2 flex flex-wrap items-baseline gap-x-3">
                      <span className="font-bold text-ocean-900">{formatPHP(room.pricePerNight)}<span className="font-normal text-ink-soft"> / night</span></span>
                      {!fits && <span className={cn("text-xs font-bold text-coral-600")}>Too small for {pluralize(guests, "guest")} in {pluralize(value.rooms, "room")}</span>}
                    </span>
                  </span>
                </span>
              </OptionCard>
            );
          })}
        </div>
        <InlineError message={errors.roomId} />
      </StepSection>
    </div>
  );
}

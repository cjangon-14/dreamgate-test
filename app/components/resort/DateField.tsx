import { useState } from "react";
import { CalendarDays } from "lucide-react";
import type { DateRange } from "react-day-picker";
import { Calendar } from "~/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover";
import { addDays, formatDateKey, parseDateKey, toDateKey, todayKey } from "~/lib/dates";
import { BOOKING_WINDOW_DAYS } from "~/lib/booking/validation";
import { cn } from "~/lib/utils";

const triggerClass =
  "field-input flex items-center justify-between gap-3 text-left aria-[invalid=true]:border-coral-500";

function bounds() {
  const today = parseDateKey(todayKey())!;
  const last = parseDateKey(addDays(todayKey(), BOOKING_WINDOW_DAYS))!;
  return { today, last, disabled: [{ before: today }, { after: last }] };
}

export function DateField({
  id,
  label,
  value,
  onChange,
  error,
  footnote,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (key: string) => void;
  error?: string;
  footnote?: (key: string) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const selected = parseDateKey(value);
  const { today, disabled } = bounds();
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button id={id} type="button" className={triggerClass} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}>
            <span className={cn(!selected && "text-ink-soft/60")}>
              {selected ? formatDateKey(value, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Select a date"}
            </span>
            <CalendarDays className="h-4 w-4 text-lagoon-600" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto rounded-2xl border-sand-200 p-0 shadow-xl">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected ?? today}
            disabled={disabled}
            onSelect={(date) => {
              if (date) {
                onChange(toDateKey(date));
                setOpen(false);
              }
            }}
          />
        </PopoverContent>
      </Popover>
      {error ? (
        <p id={`${id}-error`} className="field-error">{error}</p>
      ) : (
        value && footnote && <div className="mt-1.5 text-xs text-ink-soft">{footnote(value)}</div>
      )}
    </div>
  );
}

export function DateRangeField({
  id,
  checkIn,
  checkOut,
  onChange,
  errors,
}: {
  id: string;
  checkIn: string;
  checkOut: string;
  onChange: (range: { checkIn: string; checkOut: string }) => void;
  errors?: { checkIn?: string; checkOut?: string };
}) {
  const [open, setOpen] = useState(false);
  const from = parseDateKey(checkIn);
  const to = parseDateKey(checkOut);
  const { today, disabled } = bounds();
  const error = errors?.checkIn ?? errors?.checkOut;
  const fmt = (key: string) => formatDateKey(key, { weekday: "short", day: "numeric", month: "short" });

  return (
    <div>
      <span className="field-label" id={`${id}-label`}>Dates</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            className={cn(triggerClass, "grid grid-cols-[1fr_auto_1fr_auto]")}
            aria-labelledby={`${id}-label`}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
          >
            <span>
              <span className="block text-[0.65rem] font-bold uppercase tracking-widest text-ink-soft">Check-in</span>
              <span className={cn(!from && "text-ink-soft/60")}>{from ? fmt(checkIn) : "Add date"}</span>
            </span>
            <span className="px-3 text-ink-soft" aria-hidden="true">→</span>
            <span>
              <span className="block text-[0.65rem] font-bold uppercase tracking-widest text-ink-soft">Check-out</span>
              <span className={cn(!to && "text-ink-soft/60")}>{to ? fmt(checkOut) : "Add date"}</span>
            </span>
            <CalendarDays className="h-4 w-4 text-lagoon-600" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto max-w-[calc(100vw-2rem)] rounded-2xl border-sand-200 p-0 shadow-xl">
          <Calendar
            mode="range"
            numberOfMonths={typeof window !== "undefined" && window.innerWidth >= 768 ? 2 : 1}
            selected={{ from, to } as DateRange}
            defaultMonth={from ?? today}
            disabled={disabled}
            min={1}
            onSelect={(range) => {
              const nextIn = range?.from ? toDateKey(range.from) : "";
              const nextOut = range?.to ? toDateKey(range.to) : "";
              onChange({ checkIn: nextIn, checkOut: nextOut === nextIn ? "" : nextOut });
              if (range?.from && range?.to && nextOut !== nextIn) setOpen(false);
            }}
          />
          <p className="border-t border-sand-200 px-4 py-3 text-xs text-ink-soft">
            Check-in from 15:00 · Check-out by 12:00
          </p>
        </PopoverContent>
      </Popover>
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}

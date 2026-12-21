import { useState } from "react";
import { useNavigate } from "react-router";
import { motion } from "framer-motion";
import { Sun, Tent, BedDouble } from "lucide-react";
import { DateField, DateRangeField } from "~/components/resort/DateField";
import type { CabanaType } from "~/types";
import type { BookingKind } from "~/lib/booking/types";
import { cn } from "~/lib/utils";

const tabs: { id: BookingKind; label: string; icon: typeof Sun }[] = [
  { id: "day-pass", label: "Day Pass", icon: Sun },
  { id: "cabana", label: "Cabana", icon: Tent },
  { id: "stay", label: "Resort Stay", icon: BedDouble },
];

function GuestSelect({ id, label, value, onChange, min, max }: { id: string; label: string; value: number; onChange: (n: number) => void; min: number; max: number }) {
  return (
    <div>
      <label htmlFor={id} className="field-label">{label}</label>
      <select id={id} className="field-input appearance-none" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
          <option key={n} value={n}>{n}</option>
        ))}
      </select>
    </div>
  );
}

/** Compact booking starter on the homepage; hands off to /booking with pre-filled params. */
export function QuickBooking({ cabanas }: { cabanas: CabanaType[] }) {
  const navigate = useNavigate();
  const [kind, setKind] = useState<BookingKind>("day-pass");
  const [date, setDate] = useState("");
  const [range, setRange] = useState({ checkIn: "", checkOut: "" });
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [cabanaId, setCabanaId] = useState(cabanas[0]?.id ?? "");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams({ type: kind, adults: String(adults), children: String(children) });
    if (kind === "stay") {
      if (range.checkIn) params.set("checkIn", range.checkIn);
      if (range.checkOut) params.set("checkOut", range.checkOut);
    } else if (date) {
      params.set("date", date);
    }
    if (kind === "cabana") params.set("cabana", cabanaId);
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <form onSubmit={submit} className="rounded-[1.75rem] bg-white p-2 shadow-[0_30px_80px_-30px_rgba(4,32,43,0.45)]" aria-label="Plan your visit">
      <div role="tablist" aria-label="Booking type" className="grid grid-cols-3 gap-1 rounded-[1.4rem] bg-sand-100 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={kind === id}
            onClick={() => setKind(id)}
            className={cn(
              "relative flex items-center justify-center gap-2 whitespace-nowrap rounded-[1.1rem] px-2 py-2.5 text-sm font-bold transition-colors",
              kind === id ? "text-ocean-900" : "text-ink-soft hover:text-ocean-800",
            )}
          >
            {kind === id && (
              <motion.span layoutId="quick-tab" className="absolute inset-0 rounded-[1.1rem] bg-white shadow-sm" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
            )}
            <Icon className="relative hidden h-4 w-4 sm:block" aria-hidden="true" />
            <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 p-4 sm:p-5 md:grid-cols-[1.6fr_1fr_1fr_auto] md:items-end">
        {kind === "stay" ? (
          <DateRangeField id="quick-range" checkIn={range.checkIn} checkOut={range.checkOut} onChange={setRange} />
        ) : (
          <DateField id="quick-date" label={kind === "cabana" ? "Reservation date" : "Visit date"} value={date} onChange={setDate} />
        )}
        {kind === "cabana" ? (
          <>
            <div>
              <label htmlFor="quick-cabana" className="field-label">Cabana</label>
              <select id="quick-cabana" className="field-input appearance-none" value={cabanaId} onChange={(e) => setCabanaId(e.target.value)}>
                {cabanas.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} (up to {c.maxGuests})</option>
                ))}
              </select>
            </div>
            <GuestSelect id="quick-adults" label="Guests (12+)" value={adults} onChange={setAdults} min={1} max={10} />
          </>
        ) : (
          <>
            <GuestSelect id="quick-adults" label="Adults (12+)" value={adults} onChange={setAdults} min={1} max={10} />
            <GuestSelect id="quick-children" label="Children (3–11)" value={children} onChange={setChildren} min={0} max={8} />
          </>
        )}
        <button type="submit" className="btn-coral h-[50px] w-full px-7 md:w-auto">
          {kind === "stay" ? "Check rooms" : "See prices"}
        </button>
      </div>
    </form>
  );
}

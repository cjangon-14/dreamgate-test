import { Link } from "react-router";
import { ArrowRight, BedDouble, Sun, Tent } from "lucide-react";
import { catalog, effectiveStatus, type BookingResponse, type BookingStatus } from "~/data/bookings";
import { describeSelection } from "~/lib/booking/describe";
import { BOOKING_KIND_LABEL, type BookingKind } from "~/lib/booking/types";
import { formatDateKey } from "~/lib/dates";
import { formatPHP, photoUrl } from "~/lib/format";
import { cn } from "~/lib/utils";

export const KIND_ICON: Record<BookingKind, typeof Sun> = { "day-pass": Sun, cabana: Tent, stay: BedDouble };

const STATUS_STYLE: Record<BookingStatus, { label: string; className: string }> = {
  0: { label: "Awaiting payment", className: "bg-sand-200 text-ocean-900" },
  1: { label: "Confirmed", className: "bg-palm-100 text-palm-700" },
  2: { label: "Cancelled", className: "bg-coral-100 text-coral-600" },
  3: { label: "Completed", className: "bg-foam text-ocean-800" },
};

export function StatusBadge({ booking, className }: { booking: BookingResponse; className?: string }) {
  const status = STATUS_STYLE[effectiveStatus(booking)];
  return <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-bold", status.className, className)}>{status.label}</span>;
}

/** Cover photo for a booking, taken from the room or cabana it is for. */
export function bookingPhotoId(booking: BookingResponse): string {
  const s = booking.selection;
  if (s.kind === "stay") return catalog.rooms.find((r) => r.id === s.roomId)?.photos[0].id ?? "1611892440504-42a792e24d32";
  if (s.kind === "cabana") return catalog.cabanas.find((c) => c.id === s.cabanaId)?.photo.id ?? "1774552803490-1c95b9020453";
  return "1781735562676-46df9b3bbf59";
}

export function dateLabel(booking: BookingResponse) {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  return booking.end_date
    ? `${formatDateKey(booking.slot_date, { day: "numeric", month: "short" })} – ${formatDateKey(booking.end_date, opts)}`
    : formatDateKey(booking.slot_date, { weekday: "short", ...opts });
}

export function BookingFacts({ booking }: { booking: BookingResponse }) {
  const { facts } = describeSelection(booking.selection, catalog);
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{BOOKING_KIND_LABEL[booking.kind]}</p>
          <p className="mt-1 font-display text-2xl text-ocean-900">{booking.title}</p>
        </div>
        <StatusBadge booking={booking} />
      </div>
      <dl className="mt-4 space-y-1.5 text-sm">
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Reference</dt><dd className="font-mono font-bold">{booking.booking_code}</dd></div>
        {facts.map((f) => (
          <div key={f.label} className="flex justify-between gap-4"><dt className="text-ink-soft">{f.label}</dt><dd className="text-right font-medium">{f.value}</dd></div>
        ))}
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Lead guest</dt><dd className="text-right font-medium">{booking.name}</dd></div>
      </dl>
    </div>
  );
}

export function QuoteTable({ booking }: { booking: BookingResponse }) {
  const { quote } = booking;
  return (
    <div className="mt-5 border-t border-dashed border-sand-300 pt-4">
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
      <div className="mt-4 flex items-baseline justify-between border-t border-sand-300 pt-4">
        <span className="font-bold">Total</span>
        <span className="font-display text-3xl text-ocean-900 tabular-nums">{formatPHP(quote.total)}</span>
      </div>
      <p className="mt-1 text-right text-xs text-ink-soft">Sample prices, VAT included</p>
    </div>
  );
}

export function BookingListItem({ booking }: { booking: BookingResponse }) {
  const Icon = KIND_ICON[booking.kind];
  return (
    <li>
      <Link
        to={`/my-bookings/${booking.booking_code}`}
        className="group grid grid-cols-[72px_1fr] items-center gap-4 rounded-2xl border border-sand-200 bg-white p-3 transition-colors hover:border-ocean-800/40 sm:grid-cols-[112px_1fr_auto] sm:gap-6"
      >
        <span className="block aspect-square overflow-hidden rounded-xl">
          <img src={photoUrl(bookingPhotoId(booking), 240, 240)} alt="" loading="lazy" className="h-full w-full object-cover" />
        </span>
        <span className="block min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <Icon className="h-4 w-4 text-lagoon-600" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-widest text-ink-soft">{BOOKING_KIND_LABEL[booking.kind]}</span>
            <StatusBadge booking={booking} />
          </span>
          <span className="mt-1 block truncate font-display text-xl text-ocean-900">{booking.title}</span>
          <span className="block text-sm text-ink-soft">{dateLabel(booking)} · <span className="font-mono">{booking.booking_code}</span></span>
        </span>
        <span className="col-span-2 flex items-center justify-between gap-3 border-t border-sand-200 pt-3 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
          <span className="block font-bold text-ocean-900">{formatPHP(booking.quote.total)}</span>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-lagoon-600 group-hover:text-coral-600">Details <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
        </span>
      </Link>
    </li>
  );
}

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { formatPHP } from "~/lib/format";
import { cn } from "~/lib/utils";
import { Stepper } from "~/components/resort/primitives";
import type { AddOn } from "~/types";

export function StepSection({ title, description, children, id }: { title: string; description?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <fieldset id={id} className="scroll-mt-32 border-t border-sand-200 pt-8 first:border-t-0 first:pt-0">
      <legend className="float-left w-full font-display text-2xl text-ocean-900">{title}</legend>
      {description && <p className="clear-both pt-1 text-sm text-ink-soft">{description}</p>}
      <div className="clear-both pt-5">{children}</div>
    </fieldset>
  );
}

/** Radio card. Wraps a visually hidden native radio so keyboard and screen readers work as expected. */
export function OptionCard({
  name,
  value,
  checked,
  onSelect,
  disabled,
  children,
  className,
}: {
  name: string;
  value: string;
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer rounded-2xl border bg-white p-4 transition-all duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-lagoon-500/25",
        checked ? "border-ocean-800 shadow-[0_0_0_1px_var(--color-ocean-800)]" : "border-sand-300 hover:border-ocean-800/40",
        disabled && "cursor-not-allowed opacity-55 hover:border-sand-300",
        className,
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={onSelect} className="sr-only" />
      <span
        className={cn(
          "absolute top-4 right-4 flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
          checked ? "border-ocean-800 bg-ocean-800 text-white" : "border-sand-300 bg-white",
        )}
        aria-hidden="true"
      >
        {checked && <Check className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className="block w-full pr-7">{children}</span>
    </label>
  );
}

export function AddOnList({
  addOns,
  value,
  guests,
  onChange,
}: {
  addOns: AddOn[];
  value: Record<string, number>;
  guests: number;
  onChange: (next: Record<string, number>) => void;
}) {
  return (
    <ul className="divide-y divide-sand-200 rounded-2xl border border-sand-300 bg-white px-4">
      {addOns.map((addOn) => {
        const qty = value[addOn.id] ?? 0;
        const set = (n: number) => onChange({ ...value, [addOn.id]: n });
        if (addOn.maxQuantity === 1) {
          const price = addOn.unit === "per guest" ? addOn.price * guests : addOn.price;
          return (
            <li key={addOn.id}>
              <label className="flex cursor-pointer items-center justify-between gap-4 py-3">
                <span>
                  <span className="block font-bold text-ink">{addOn.name}</span>
                  <span className="block text-sm text-ink-soft">{addOn.description}</span>
                  <span className="block text-sm font-bold text-ocean-800">
                    {formatPHP(price)}{addOn.unit === "per guest" && ` (${formatPHP(addOn.price)} × ${guests})`}
                  </span>
                </span>
                <input type="checkbox" checked={qty > 0} onChange={(e) => set(e.target.checked ? 1 : 0)} className="h-5 w-5 shrink-0 accent-ocean-800" />
              </label>
            </li>
          );
        }
        return (
          <li key={addOn.id}>
            <Stepper
              label={addOn.name}
              hint={`${addOn.description} ${formatPHP(addOn.price)} each.`}
              value={qty}
              min={0}
              max={addOn.maxQuantity}
              onChange={set}
            />
          </li>
        );
      })}
    </ul>
  );
}

export function InlineError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-3 rounded-xl bg-coral-100 px-4 py-2.5 text-sm font-medium text-coral-600">
      {message}
    </p>
  );
}

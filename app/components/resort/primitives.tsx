import type { ReactNode } from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Info } from "lucide-react";
import { cn } from "~/lib/utils";
import { photoSrcSet, photoUrl } from "~/lib/format";
import type { Photo } from "~/types";

/** Fades content up as it scrolls into view. Honours reduced-motion via MotionConfig in root. */
export function Reveal({
  children,
  delay = 0,
  className,
  ...rest
}: { children: ReactNode; delay?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** Responsive Unsplash image. `ratio` = height / width for cropping. */
export function ResortPhoto({
  photo,
  ratio,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
  className,
}: {
  photo: Photo;
  ratio?: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <img
      src={photoUrl(photo.id, 1200, ratio ? Math.round(1200 * ratio) : undefined)}
      srcSet={photoSrcSet(photo.id, undefined, ratio)}
      sizes={sizes}
      alt={photo.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("h-full w-full bg-sand-200 object-cover", className)}
    />
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
  tone = "dark",
  action,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        align === "center" ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && <p className={cn("eyebrow", tone === "light" && "text-aqua-300")}>{eyebrow}</p>}
        <h2 className={cn("display-lg mt-3", tone === "light" ? "text-white" : "text-ocean-900")}>{title}</h2>
        {intro && (
          <p className={cn("mt-4 text-lg leading-relaxed", tone === "light" ? "text-white/75" : "text-ink-soft")}>
            {intro}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Image-led header for inner pages. Pair with `handle = { overlayHeader: true }`. */
export function PageHero({
  eyebrow,
  title,
  intro,
  photo,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  photo: Photo;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate flex min-h-[62vh] items-end overflow-hidden bg-ocean-900 pt-28 pb-14 text-white md:min-h-[68vh] md:pb-20">
      <div className="absolute inset-0 -z-10">
        <ResortPhoto photo={photo} priority sizes="100vw" className="hero-zoom" />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-950/85 via-ocean-950/35 to-ocean-950/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ocean-950/75 via-ocean-950/25 to-transparent" />
      </div>
      <div className="container-resort">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="eyebrow text-aqua-300">{eyebrow}</p>
          <h1 className="display-xl mt-4">{title}</h1>
          {intro && <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/80">{intro}</p>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </motion.div>
      </div>
    </section>
  );
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 rounded-xl border border-sand-300 bg-sand-100/70 px-4 py-3 text-xs leading-relaxed text-ink-soft",
        className,
      )}
    >
      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lagoon-600" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/** Small +/- stepper used for guest counts and add-on quantities. */
export function Stepper({
  label,
  hint,
  value,
  min = 0,
  max = 20,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}) {
  const btn =
    "flex h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-lg font-bold text-ocean-800 transition hover:border-ocean-800 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-sand-300";
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="font-bold text-ink">{label}</p>
        {hint && <p className="text-sm text-ink-soft">{hint}</p>}
      </div>
      <div className="flex items-center gap-3" role="group" aria-label={label}>
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
          −
        </button>
        <output className="w-6 text-center text-lg font-bold tabular-nums" aria-live="polite">
          {value}
        </output>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${label.toLowerCase()}`}>
          +
        </button>
      </div>
    </div>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", className)}>
      {children}
    </span>
  );
}

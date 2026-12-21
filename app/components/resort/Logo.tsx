import { cn } from "~/lib/utils";

/** Dream Gate wordmark: an arched "gate" with a wave line, plus a serif name. */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const color = tone === "light" ? "text-white" : "text-ocean-800";
  return (
    <span className={cn("inline-flex items-center gap-2.5", color, className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <path
          d="M6 27V15a10 10 0 0 1 20 0v12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M4 22c2.7 0 2.7-2 5.3-2s2.7 2 5.4 2 2.6-2 5.3-2 2.7 2 5.3 2 2.7-2 2.7-2"
          fill="none"
          className="stroke-coral-500"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="16" cy="11" r="2.2" className="fill-coral-500" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[1.35rem] font-semibold tracking-tight">Dream Gate</span>
        <span className="mt-0.5 text-[0.55rem] font-bold uppercase tracking-[0.32em] opacity-70">
          Waterpark &amp; Resort
        </span>
      </span>
    </span>
  );
}

import { Ruler, Users, Baby, Clock, Wrench, CircleCheck } from "lucide-react";
import type { AttractionCategory, OperatingStatus, WaterAttraction } from "~/types";
import { Chip } from "./primitives";
import { cn } from "~/lib/utils";

export const CATEGORY_LABEL: Record<AttractionCategory, string> = {
  thrill: "Thrill Rides",
  family: "Family Attractions",
  kids: "Kids' Zone",
  relaxation: "Relaxation",
  pools: "Pools & Waves",
};

const STATUS: Record<OperatingStatus, { label: string; className: string; icon: typeof Clock }> = {
  open: { label: "Open", className: "bg-palm-100 text-palm-700", icon: CircleCheck },
  "opens-later": { label: "Opens later", className: "bg-sand-200 text-ocean-800", icon: Clock },
  maintenance: { label: "Closed today", className: "bg-coral-100 text-coral-600", icon: Wrench },
};

export function StatusChip({ attraction, className }: { attraction: WaterAttraction; className?: string }) {
  const status = STATUS[attraction.status];
  const Icon = status.icon;
  return (
    <Chip className={cn(status.className, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {attraction.statusNote ?? status.label}
    </Chip>
  );
}

export function requirementText(attraction: WaterAttraction): string {
  if (attraction.minHeightCm) return `${attraction.minHeightCm} cm min`;
  if (attraction.minAge) return `Ages ${attraction.minAge}+`;
  if (attraction.category === "kids") return "Little ones";
  return "All ages";
}

export function RequirementChip({ attraction, className }: { attraction: WaterAttraction; className?: string }) {
  const Icon = attraction.minHeightCm ? Ruler : attraction.category === "kids" ? Baby : Users;
  return (
    <Chip className={cn("bg-white/90 text-ocean-900", className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {requirementText(attraction)}
    </Chip>
  );
}

/** Five-drop intensity scale. */
export function Intensity({ level, tone = "dark" }: { level: number; tone?: "dark" | "light" }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Intensity ${level} of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} viewBox="0 0 10 14" className="h-3.5 w-2.5" aria-hidden="true">
          <path
            d="M5 0C5 0 0 6 0 9a5 5 0 0 0 10 0C10 6 5 0 5 0Z"
            className={i < level ? "fill-lagoon-500" : tone === "light" ? "fill-white/25" : "fill-sand-300"}
          />
        </svg>
      ))}
    </span>
  );
}

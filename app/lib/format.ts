const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

export function formatPHP(amount: number): string {
  return peso.format(Math.round(amount));
}

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/** Unsplash image URL for a photo id at a given width. */
export function photoUrl(id: string, width = 1200, height?: number): string {
  const params = new URLSearchParams({
    auto: "format",
    fit: "crop",
    q: "75",
    w: String(width),
  });
  if (height) params.set("h", String(height));
  return `https://images.unsplash.com/photo-${id}?${params.toString()}`;
}

export function photoSrcSet(id: string, widths = [480, 800, 1200, 1800, 2400], ratio?: number): string {
  return widths
    .map((w) => `${photoUrl(id, w, ratio ? Math.round(w * ratio) : undefined)} ${w}w`)
    .join(", ");
}

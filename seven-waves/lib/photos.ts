import type { Photo } from "./store";

// Openverse is a free, open catalog of openly licensed images run by WordPress.org.
// No API key is needed. We use its thumbnail proxy so every photo loads from one host.
const OPENVERSE = process.env.OPENVERSE_URL ?? "https://api.openverse.org";

type OpenverseImage = {
  id: string;
  title?: string;
  creator?: string | null;
  creator_url?: string | null;
  license: string;
  license_version?: string;
  license_url?: string;
  foreign_landing_url?: string;
  width?: number;
  height?: number;
  thumbnail?: string;
};

/** Find one openly licensed photo for an image direction. Returns null on any failure. */
export async function findPhoto(query: string): Promise<Photo | null> {
  const q = query.replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  if (!q) return null;
  // Mood first: wide photos for the full phrase, then the first three words, then any shape.
  const short = q.split(" ").slice(0, 3).join(" ");
  const tries: [string, boolean][] = [[q, true], ...(short !== q ? ([[short, true]] as [string, boolean][]) : []), [short, false]];
  for (const [term, wide] of tries) {
    const p = await searchOnce(term, wide);
    if (p) return p;
  }
  return null;
}

async function searchOnce(q: string, wide: boolean): Promise<Photo | null> {
  const url = `${OPENVERSE}/v1/images/?q=${encodeURIComponent(q)}&page_size=12&mature=false&category=photograph&license=by,by-sa,cc0,pdm${wide ? "&aspect_ratio=wide" : ""}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "SevenWaves/1.0 (+https://sevenwaves.app)" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: OpenverseImage[] };
    const results = (data.results ?? []).filter((r) => r.thumbnail);
    const pick =
      results.find((r) => (r.width ?? 0) >= 1200 && (r.width ?? 0) >= (r.height ?? 0)) ??
      results.find((r) => (r.width ?? 0) >= 640) ??
      results[0];
    if (!pick?.thumbnail) return null;
    const license = `${pick.license.toUpperCase()}${pick.license_version ? ` ${pick.license_version}` : ""}`;
    return {
      src: pick.thumbnail,
      credit: pick.creator ? `${pick.creator}` : "Unknown creator",
      creditUrl: pick.creator_url ?? pick.foreign_landing_url ?? undefined,
      license: pick.license === "cc0" ? "CC0" : pick.license === "pdm" ? "Public domain" : `CC ${license}`,
      licenseUrl: pick.license_url ?? undefined,
      sourceUrl: pick.foreign_landing_url ?? undefined,
    };
  } catch {
    return null;
  }
}

/** Accept a person's own https photo link. */
export function ownPhoto(url: string, credit?: string): Photo | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    return { src: u.toString(), credit: credit?.trim() || "Shared by the person", own: true };
  } catch {
    return null;
  }
}

/** Where a photo is shown from: Openverse thumbnails go through /api/photo on this site. */
export function displaySrc(photo: Photo, site = ""): string {
  if (photo.own) return photo.src;
  return `${site}/api/photo?u=${encodeURIComponent(photo.src)}`;
}

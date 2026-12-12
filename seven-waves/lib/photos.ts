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
  url?: string;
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
  const url = `${OPENVERSE}/v1/images/?q=${encodeURIComponent(q)}&page_size=16&mature=false&category=photograph&license=by,by-sa,cc0,pdm${wide ? "&aspect_ratio=wide" : ""}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: OpenverseImage[] };
    const results = (data.results ?? []).filter((r) => r.thumbnail);
    const big = (r: OpenverseImage) => (r.width ?? 0) >= 1200 && (r.width ?? 0) >= (r.height ?? 0);
    const ok = (r: OpenverseImage) => (r.width ?? 0) >= 640;
    const ranked = [...results.filter(big), ...results.filter((r) => !big(r) && ok(r)), ...results.filter((r) => !ok(r))].slice(0, 10);
    // Only keep a photo that actually loads: Openverse thumbnails sometimes fail, so check
    // the thumbnail and, failing that, the original file, in parallel.
    const checks = await Promise.all(
      ranked.map(async (r) => {
        if (await loads(r.thumbnail!)) return r.thumbnail!;
        const orig = r.url ? smaller(r.url) : null;
        if (orig && proxyAllowed(orig) && (await loads(orig))) return orig;
        return null;
      }),
    );
    const i = checks.findIndex(Boolean);
    if (i < 0) return null;
    const pick = ranked[i];
    const license = `${pick.license.toUpperCase()}${pick.license_version ? ` ${pick.license_version}` : ""}`;
    return {
      src: checks[i]!,
      ...(pick.url && proxyAllowed(smaller(pick.url)) && smaller(pick.url) !== checks[i] ? { original: smaller(pick.url) } : {}),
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

const UA = "SevenWaves/1.0 (+https://sevenwaves.app)";

/** One specific openly licensed photo, chosen by its Openverse image id, with its credit and license. */
export async function photoById(id: string): Promise<Photo | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const res = await fetch(`${OPENVERSE}/v1/images/${id}/`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(3500) });
    if (!res.ok) return null;
    const pick = (await res.json()) as OpenverseImage;
    if (!["by", "by-sa", "cc0", "pdm"].includes(pick.license)) return null;
    const orig = pick.url ? smaller(pick.url) : null;
    const src = pick.thumbnail && (await loads(pick.thumbnail)) ? pick.thumbnail : orig && proxyAllowed(orig) && (await loads(orig)) ? orig : null;
    if (!src) return null;
    const license = `${pick.license.toUpperCase()}${pick.license_version ? ` ${pick.license_version}` : ""}`;
    return {
      src,
      ...(orig && proxyAllowed(orig) && orig !== src ? { original: orig } : {}),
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

/** WordPress Photo Directory originals are huge: ask its image CDN for a 1200px copy. */
function smaller(u: string): string {
  try {
    const x = new URL(u);
    if (x.hostname === "pd.w.org") return `https://i0.wp.com/pd.w.org${x.pathname}?w=1200`;
  } catch {}
  return u;
}

/** True when the link answers with an image within a few seconds. */
async function loads(u: string): Promise<boolean> {
  try {
    const r = await fetch(u, { headers: { "User-Agent": UA, Accept: "image/*" }, signal: AbortSignal.timeout(3000) });
    const good = r.ok && (r.headers.get("content-type") ?? "").startsWith("image/");
    await r.body?.cancel().catch(() => {});
    return good;
  } catch {
    return false;
  }
}

/** Hosts the photo route may fetch from: Openverse thumbnails and the big open photo libraries. */
export function proxyAllowed(u: string): boolean {
  if (/^https:\/\/api\.openverse\.org\/v1\/images\/[0-9a-f-]{36}\/thumb\/$/.test(u)) return true;
  try {
    const { protocol, hostname } = new URL(u);
    if (protocol !== "https:") return false;
    if (hostname === "i0.wp.com") return new URL(u).pathname.startsWith("/pd.w.org/");
    return (
      hostname === "upload.wikimedia.org" ||
      hostname === "live.staticflickr.com" ||
      /^farm\d+\.staticflickr\.com$/.test(hostname) ||
      hostname === "pd.w.org" ||
      hostname === "images.rawpixel.com"
    );
  } catch {
    return false;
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
  return `${site}/api/photo?u=${encodeURIComponent(photo.src)}${photo.original ? `&o=${encodeURIComponent(photo.original)}` : ""}`;
}

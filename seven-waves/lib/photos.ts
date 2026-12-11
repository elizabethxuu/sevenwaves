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
  const q = query.replace(/[^\p{L}\p{N}\s'-]/gu, " ").trim().slice(0, 120);
  if (!q) return null;
  const url = `${OPENVERSE}/v1/images/?q=${encodeURIComponent(q)}&page_size=8&mature=false&category=photograph&license=by,by-sa,cc0,pdm`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "SevenWaves/1.0 (+https://sevenwaves.app)" },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: OpenverseImage[] };
    const pick = (data.results ?? []).find((r) => (r.width ?? 0) >= 640 && r.thumbnail) ?? data.results?.[0];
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

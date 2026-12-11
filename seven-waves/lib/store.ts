import { Redis } from "@upstash/redis";
import { nanoid, customAlphabet } from "nanoid";
import { createHash, randomInt } from "node:crypto";

export type Wish = {
  wave: number; // 1..7
  text: string;
  feeling?: string;
  castAt: string;
};

export type Photo = {
  src: string;
  credit: string;
  creditUrl?: string;
  license?: string;
  licenseUrl?: string;
  sourceUrl?: string;
  /** The full-size file, used when the thumbnail will not load. */
  original?: string;
  /** True when the person supplied their own photo link. */
  own?: boolean;
};

export type BoardWave = {
  wave: number;
  headline: string;
  words: string[];
  palette: string[]; // hex colors
  imagery: string; // a short image direction, e.g. "salt light on a white linen sail"
  photo?: Photo;
};

export type Board = {
  title: string;
  intention: string;
  waves: BoardWave[];
  closing: string;
  composedAt: string;
  /** Whether openly licensed photos were found for each wave. */
  photos?: boolean;
};

export type Reflection = {
  id: string;
  wave: number;
  note: string;
  at: string;
};

export type Tide = {
  id: string;
  wave: number;
  action: string;
  at: string;
};

export type Ritual = {
  id: string;
  name: string;
  year: number;
  place?: string;
  createdAt: string;
  wishes: Wish[];
  board?: Board;
  reflections: Reflection[];
  tides: Tide[];
  /** Public id used in board links. The ritual id itself stays private. */
  shareId?: string;
  /** SHA-256 of the recovery phrase. The phrase itself is never stored. */
  phraseHash?: string;
  /** Rituals with a share id never render by their private id. */
  privateId?: boolean;
};

// --- storage: Upstash Redis in production, in-memory for local dev ---------

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

const g = globalThis as unknown as { __sevenWaves?: Map<string, Ritual> };
const memory = (g.__sevenWaves ??= new Map<string, Ritual>());

const key = (id: string) => `seven-waves:ritual:${id}`;
const shareKey = (shareId: string) => `seven-waves:share:${shareId}`;
const phraseKey = (hash: string) => `seven-waves:phrase:${hash}`;

// In-memory indexes for local dev
const gi = globalThis as unknown as { __swIndex?: Map<string, string> };
const index = (gi.__swIndex ??= new Map<string, string>());

async function setIndex(k: string, id: string) {
  if (redis) await redis.set(k, id);
  else index.set(k, id);
}
async function getIndex(k: string): Promise<string | null> {
  if (redis) return (await redis.get<string>(k)) ?? null;
  return index.get(k) ?? null;
}
async function delIndex(k: string) {
  if (redis) await redis.del(k);
  else index.delete(k);
}

// --- recovery phrases ------------------------------------------------------

const WORDS = (
  "amber anchor aqua azure bay beacon bloom breeze brine cape cedar citrus clay cliff cloud coast coral cove " +
  "crest current dawn delta dune dusk ember fern ferry fig foam gale glass gull harbor haze heron honey isle " +
  "ivory jade kelp lagoon lantern lark lemon lilac linen lotus lumen marble marina meadow mint mist moon moss " +
  "nectar opal orchid palm pearl pebble petal pier pine plum poppy prism quartz quay rain reef ripple river " +
  "rose saffron sage sail salt sand shell shore silk sky slate spray spruce star stone storm sun surf swell " +
  "teal thyme tide tulip twilight velvet vine violet wave willow wind wren"
).split(" ");

export function newRecoveryPhrase(): string {
  const w = Array.from({ length: 4 }, () => WORDS[randomInt(WORDS.length)]);
  return `${w.join("-")}-${randomInt(10, 100)}`;
}

export function hashPhrase(phrase: string): string {
  const norm = phrase.toLowerCase().trim().split(/[^a-z0-9]+/).filter(Boolean).join("-");
  return createHash("sha256").update(`seven-waves:${norm}`).digest("hex");
}

const shareAlphabet = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 14);

export async function getRitual(id: string): Promise<Ritual | null> {
  if (redis) return (await redis.get<Ritual>(key(id))) ?? null;
  return memory.get(id) ?? null;
}

export async function saveRitual(r: Ritual): Promise<Ritual> {
  if (redis) await redis.set(key(r.id), r);
  else memory.set(r.id, r);
  return r;
}

export async function createRitual(input: { name: string; year: number; place?: string }) {
  const phrase = newRecoveryPhrase();
  const ritual: Ritual = {
    id: nanoid(21),
    shareId: shareAlphabet(),
    phraseHash: hashPhrase(phrase),
    privateId: true,
    name: input.name,
    year: input.year,
    place: input.place,
    createdAt: new Date().toISOString(),
    wishes: [],
    reflections: [],
    tides: [],
  };
  await saveRitual(ritual);
  await setIndex(shareKey(ritual.shareId!), ritual.id);
  await setIndex(phraseKey(ritual.phraseHash!), ritual.id);
  await bump("rituals");
  return { ritual, phrase };
}

/** Give an early ritual (made before share ids) a share id. Returns a new recovery phrase only if one was just created. */
export async function ensureKeys(r: Ritual, opts: { phrase?: boolean } = {}): Promise<string | null> {
  let phrase: string | null = null;
  let changed = false;
  if (!r.shareId) {
    r.shareId = shareAlphabet();
    await setIndex(shareKey(r.shareId), r.id);
    changed = true;
  }
  if (opts.phrase && !r.phraseHash) {
    phrase = newRecoveryPhrase();
    r.phraseHash = hashPhrase(phrase);
    await setIndex(phraseKey(r.phraseHash), r.id);
    changed = true;
  }
  if (changed) await saveRitual(r);
  return phrase;
}

export async function findByPhrase(phrase: string): Promise<Ritual | null> {
  const id = await getIndex(phraseKey(hashPhrase(phrase)));
  return id ? getRitual(id) : null;
}

/** Public lookup for board pages, previews and Ask. Never resolves a ritual with privateId by its private id. */
export async function getPublicRitual(param: string): Promise<Ritual | null> {
  const id = await getIndex(shareKey(param));
  if (id) return getRitual(id);
  const legacy = await getRitual(param);
  return legacy && !legacy.privateId ? legacy : null;
}

// --- usage counters (aggregate only, no personal data) ---------------------

const statKey = (k: string) => `seven-waves:stats:${k}`;
const stats = new Map<string, number>();

export async function bump(k: "rituals" | "boards" | "deleted") {
  try {
    if (redis) await redis.incr(statKey(k));
    else stats.set(k, (stats.get(k) ?? 0) + 1);
  } catch {}
}

export async function getStats() {
  const keys = ["rituals", "boards", "deleted"] as const;
  if (redis) {
    const vals = await redis.mget<(number | null)[]>(...keys.map(statKey));
    return Object.fromEntries(keys.map((k, i) => [k, Number(vals[i] ?? 0)]));
  }
  return Object.fromEntries(keys.map((k) => [k, stats.get(k) ?? 0]));
}

export async function deleteRitual(r: Ritual): Promise<boolean> {
  if (r.shareId) await delIndex(shareKey(r.shareId));
  if (r.phraseHash) await delIndex(phraseKey(r.phraseHash));
  await bump("deleted");
  if (redis) return (await redis.del(key(r.id))) > 0;
  return memory.delete(r.id);
}

export async function requireRitual(id: string): Promise<Ritual> {
  const r = await getRitual(id);
  if (!r) throw new Error(`No ritual found with id "${id}". If the person has a recovery phrase, call find_my_ritual. Otherwise start one with start_ritual.`);
  return r;
}

export const newId = () => nanoid(10);

// --- the living board ------------------------------------------------------

/** How "lived" a wave is, 0.25 (just cast) → 1 (fully lived), driven by reflections. */
export function intensity(r: Ritual, wave: number): number {
  const n = r.reflections.filter((x) => x.wave === wave).length;
  return Math.min(1, 0.25 + n * 0.15);
}

export function waveStatus(r: Ritual) {
  const now = Date.now();
  return [1, 2, 3, 4, 5, 6, 7].map((wave) => {
    const wish = r.wishes.find((w) => w.wave === wave);
    const refs = r.reflections.filter((x) => x.wave === wave);
    const last = refs.map((x) => x.at).sort().at(-1);
    const daysQuiet = last
      ? Math.floor((now - Date.parse(last)) / 86_400_000)
      : Math.floor((now - Date.parse(wish?.castAt ?? r.createdAt)) / 86_400_000);
    const level = intensity(r, wave);
    return {
      wave,
      wish: wish?.text ?? null,
      reflections: refs.length,
      lastReflection: last ?? null,
      daysQuiet,
      intensity: Number(level.toFixed(2)),
      state: !wish ? "uncast" : level >= 0.85 ? "lived" : refs.length > 0 ? "moving" : "quiet",
      openTides: r.tides.filter((t) => t.wave === wave).map((t) => t.action),
    };
  });
}

export function siteUrl(): string {
  const explicit = process.env.SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;
  return "http://localhost:3000";
}

/** Public board link. Uses the share id, never the private ritual id. */
export const boardUrl = (r: Ritual) => `${siteUrl()}/board/${r.shareId ?? r.id}`;

export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

export const VERSION = "1.0.0";

/** Fixed-window rate limit per client IP (120 requests a minute). Skipped when Redis isn't configured. */
export async function rateLimited(req: Request, limit = 120): Promise<boolean> {
  if (!redis) return false;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const key = `seven-waves:rl:${ip}:${Math.floor(Date.now() / 60_000)}`;
  try {
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, 70);
    return n > limit;
  } catch {
    return false;
  }
}

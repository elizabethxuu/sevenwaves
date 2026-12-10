import { Redis } from "@upstash/redis";
import { nanoid } from "nanoid";

export type Wish = {
  wave: number; // 1..7
  text: string;
  feeling?: string;
  castAt: string;
};

export type BoardWave = {
  wave: number;
  headline: string;
  words: string[];
  palette: string[]; // hex colors
  imagery: string; // a short image direction, e.g. "salt light on a white linen sail"
};

export type Board = {
  title: string;
  intention: string;
  waves: BoardWave[];
  closing: string;
  composedAt: string;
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
};

// --- storage: Upstash Redis in production, in-memory for local dev ---------

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

const g = globalThis as unknown as { __sevenWaves?: Map<string, Ritual> };
const memory = (g.__sevenWaves ??= new Map<string, Ritual>());

const key = (id: string) => `seven-waves:ritual:${id}`;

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
  const ritual: Ritual = {
    id: nanoid(12),
    name: input.name,
    year: input.year,
    place: input.place,
    createdAt: new Date().toISOString(),
    wishes: [],
    reflections: [],
    tides: [],
  };
  return saveRitual(ritual);
}

export async function deleteRitual(id: string): Promise<boolean> {
  if (redis) return (await redis.del(key(id))) > 0;
  return memory.delete(id);
}

export async function requireRitual(id: string): Promise<Ritual> {
  const r = await getRitual(id);
  if (!r) throw new Error(`No ritual found with id "${id}". Start one with start_ritual.`);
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

export const boardUrl = (id: string) => `${siteUrl()}/board/${id}`;

export const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII"];

export const VERSION = "1.3.0";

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

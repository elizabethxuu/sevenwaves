// Serves board photos from sevenwaves.app, so boards and the in-chat view load every photo
// from one host. Only Openverse thumbnails and the big open photo libraries are allowed:
// this is not a general image proxy.
import { proxyAllowed } from "../../../lib/photos";

const UA = "SevenWaves/1.0 (+https://sevenwaves.app)";

async function fetchImage(u: string): Promise<Response | null> {
  try {
    const upstream = await fetch(u, { headers: { "User-Agent": UA, Accept: "image/*" }, signal: AbortSignal.timeout(8000) });
    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !type.startsWith("image/")) return null;
    return new Response(upstream.body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
        "Access-Control-Allow-Origin": "*",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const tries = [params.get("u") ?? "", params.get("o") ?? ""].filter(Boolean);
  if (!tries.length || !proxyAllowed(tries[0])) return new Response("Not allowed", { status: 400 });
  for (const u of tries) {
    if (!proxyAllowed(u)) continue;
    const res = await fetchImage(u);
    if (res) return res;
  }
  return new Response("Photo unavailable", { status: 502 });
}

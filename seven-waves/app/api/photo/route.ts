// Serves Openverse photo thumbnails from sevenwaves.app, so boards and the in-chat view
// load every photo from one host. Only Openverse thumbnail URLs are allowed: this is not
// a general image proxy.
const ALLOWED = /^https:\/\/api\.openverse\.org\/v1\/images\/[0-9a-f-]{36}\/thumb\/$/;

export async function GET(req: Request) {
  const u = new URL(req.url).searchParams.get("u") ?? "";
  if (!ALLOWED.test(u)) return new Response("Not allowed", { status: 400 });
  try {
    const upstream = await fetch(u, {
      headers: { "User-Agent": "SevenWaves/1.0 (+https://sevenwaves.app)", Accept: "image/*" },
      signal: AbortSignal.timeout(8000),
    });
    const type = upstream.headers.get("content-type") ?? "";
    if (!upstream.ok || !type.startsWith("image/")) return new Response("Photo unavailable", { status: 502 });
    return new Response(upstream.body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
        "Access-Control-Allow-Origin": "*",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Photo unavailable", { status: 502 });
  }
}

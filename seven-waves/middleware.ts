import { NextResponse, type NextRequest } from "next/server";

// sevenwaves.app is the one public home for the site. Pages requested on the
// old Vercel address redirect there permanently, so search engines see a
// single site. The API (including /api/mcp) is left alone on every host so
// existing MCP connectors keep working.
const CANONICAL_HOST = "sevenwaves.app";
const OLD_HOSTS = new Set(["seven-waves.vercel.app"]);

export function middleware(req: NextRequest) {
  const host = req.headers.get("host")?.toLowerCase() ?? "";
  if (!OLD_HOSTS.has(host)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.protocol = "https:";
  url.host = CANONICAL_HOST;
  url.port = "";
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!api/|_next/|_vercel/).*)"],
};

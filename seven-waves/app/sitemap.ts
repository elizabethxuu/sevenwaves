import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  // Dates change only when a page's content changes, so search engines can trust them.
  const pages: [string, string, number][] = [
    ["", "2026-12-11", 1],
    ["/docs", "2026-12-11", 0.8],
    ["/legal/release-notes", "2026-12-11", 0.5],
    ["/legal/privacy", "2026-12-11", 0.3],
    ["/legal/security", "2026-12-11", 0.3],
    ["/legal/accessibility", "2026-12-10", 0.3],
    ["/legal/terms", "2026-12-10", 0.3],
  ];
  return pages.map(([path, date, priority]) => ({
    url: `${base}${path}`,
    lastModified: new Date(date),
    changeFrequency: "monthly",
    priority,
  }));
}

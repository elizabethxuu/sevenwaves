import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  return ["", "/docs", "/legal/privacy", "/legal/terms", "/legal/accessibility", "/legal/security", "/legal/release-notes"].map(
    (path) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: "monthly", priority: path === "" ? 1 : 0.6 }),
  );
}

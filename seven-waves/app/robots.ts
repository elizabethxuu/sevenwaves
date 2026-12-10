import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/store";

export default function robots(): MetadataRoute.Robots {
  // Boards are personal: keep them out of search results even though their links are public.
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/board/", "/api/"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}

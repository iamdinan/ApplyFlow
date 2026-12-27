import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// The signed-in pages are not listed here: they carry a noindex tag, which
// crawlers can only see if they are allowed to fetch the page.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

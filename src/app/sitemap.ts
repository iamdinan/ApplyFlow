import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Public pages only.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/sign-in` },
    { url: `${SITE_URL}/privacy` },
  ];
}

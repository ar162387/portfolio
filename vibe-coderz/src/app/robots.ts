import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";
// /resume is kept out of search with a noindex tag (src/app/resume/layout.tsx).
// It is not disallowed here, because a disallow would stop crawlers from seeing that tag.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absolute("/sitemap.xml"),
  };
}

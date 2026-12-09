import type { MetadataRoute } from "next";
import { services, projects } from "@/data/studio";
import { industries } from "@/data/industries";
import { absolute } from "@/lib/seo";

// Date each page's content last changed in a meaningful way. Update the entry
// when you edit that page's copy, so lastmod stays truthful (not the build time).
const lastModified: Record<string, string> = {
  "": "2026-12-09",
  "/services": "2026-12-09",
  "/work": "2026-12-09",
  "/about": "2026-12-09",
  "/privacy": "2026-12-09",
};
const defaultModified = "2026-12-09";
// Industry pages added 2026-12-09.

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/services",
    "/work",
    "/about",
    "/privacy",
    ...services.map((s) => `/services/${s.slug}`),
    ...industries.map((i) => `/ai-receptionist/${i.slug}`),
    ...projects.map((p) => `/work/${p.id}`),
  ].map((path) => ({
    url: absolute(path),
    lastModified: lastModified[path] ?? defaultModified,
  }));
}

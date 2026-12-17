import type { MetadataRoute } from "next";
import { offers } from "@/data/offer";
import { projects } from "@/data/portfolio";
import { industries } from "@/data/industries";
import { absolute } from "@/lib/seo";

// Date the pages' words last changed in a meaningful way. Update it when you
// edit the copy, so lastmod stays truthful (not the build time).
const lastModified = "2026-12-18";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/services",
    "/work",
    "/about",
    "/questions",
    "/privacy",
    ...offers.map((o) => `/services/${o.slug}`),
    ...industries.map((i) => `/ai-receptionist/${i.slug}`),
    ...projects.map((p) => p.address),
  ].map((path) => ({ url: absolute(path), lastModified }));
}

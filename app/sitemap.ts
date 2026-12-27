import type { MetadataRoute } from "next";
import { nav, site } from "@/content/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [...nav.map((n) => n.href), "/adatkezeles"].map((p) => ({ url: new URL(p, site.url).href }));
}

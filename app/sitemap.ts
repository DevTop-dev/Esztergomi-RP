import type { MetadataRoute } from "next";
import { allNav, site } from "@/content/site";
import { getFactions, getNews } from "@/lib/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [f, n] = await Promise.all([getFactions(), getNews()]);
  return [...allNav.map((x) => x.href), "/adatkezeles", ...f.map((x) => `/frakciok/${x.slug}`), ...n.map((x) => `/hirek/${x.slug}`)]
    .map((p) => ({ url: new URL(p, site.url).href }));
}

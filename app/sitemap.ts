import type { MetadataRoute } from "next";
import { PAGES, SITE_URL } from "@/lib/site";

const LOCALES = [["fa-AF", ""], ["ps-AF", "/ps"], ["en", "/en"]] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.flatMap((page) => {
    const p = page === "/" ? "" : page;
    const languages = Object.fromEntries(LOCALES.map(([code, prefix]) => [code, `${SITE_URL}${prefix}${p}` || SITE_URL]));
    return LOCALES.map(([, prefix]) => ({
      url: `${SITE_URL}${prefix}${p}` || SITE_URL,
      lastModified: now,
      changeFrequency: page === "/ideas" ? ("daily" as const) : ("weekly" as const),
      priority: page === "/" ? 1 : page === "/barfi" ? 0.9 : 0.8,
      alternates: { languages },
    }));
  });
}

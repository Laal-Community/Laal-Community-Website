import type { MetadataRoute } from "next";
import { PAGES, SITE_URL } from "@/lib/site";
import { allArticles } from "@/lib/articles";

const LOCALES = [["fa-AF", ""], ["ps-AF", "/ps"], ["en", "/en"]] as const;
const CODE = { fa: "fa-AF", ps: "ps-AF", en: "en" } as const;
const PREFIX = { fa: "", ps: "/ps", en: "/en" } as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = PAGES.flatMap((page) => {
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
  // Each article, in every language it exists in
  const articles = allArticles().flatMap(({ slug, date, langs }) => {
    const languages = Object.fromEntries(langs.map((l) => [CODE[l], `${SITE_URL}${PREFIX[l]}/articles/${slug}`]));
    return langs.map((l) => ({
      url: `${SITE_URL}${PREFIX[l]}/articles/${slug}`,
      lastModified: date ? new Date(date) : now,
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages },
    }));
  });
  return [...pages, ...articles];
}

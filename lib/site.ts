import { datasets } from "@/lib/datasets";
import { packages } from "@/lib/packages";
import { storeApps, BARFI } from "@/lib/store";

/** The site's canonical address. Used for metadataBase, the sitemap, robots and structured data. */
export const SITE_URL = "https://laalcommunity.vercel.app";
export const GITHUB_URL = "https://github.com/Laal-Community";
export { BARFI };

/** Public pages, without a locale prefix (Persian lives at these clean URLs). */
export const PAGES = ["/", "/barfi", "/datasets", "/npm", "/fonts", "/store", "/articles", "/ideas", "/about", "/privacy"] as const;

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path === "/" ? "" : path}` || SITE_URL);

/** hreflang map for a page path. */
export function languagesFor(path: string) {
  const p = path === "/" ? "" : path;
  return { "fa-AF": p || "/", "ps-AF": `/ps${p}`, en: `/en${p}`, "x-default": p || "/" };
}

const org = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: "Laal Community",
  alternateName: ["لعل کامیونیتی", "Laal", "د لعل ټولنه"],
  url: SITE_URL,
  logo: `${SITE_URL}/laal-logo.webp`,
  sameAs: [GITHUB_URL],
  description: "Laal Community is a tech community from Afghanistan building useful tools, datasets and learning apps in Persian (Dari) and Pashto.",
  areaServed: { "@type": "Country", name: "Afghanistan" },
  knowsLanguage: ["fa-AF", "ps-AF", "en"],
};

export function siteJsonLd(lang: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      org,
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Laal Community", inLanguage: lang, description, publisher: { "@id": `${SITE_URL}/#org` } },
    ],
  };
}

export function barfiJsonLd(url: string, description: string, lang: string) {
  return {
    "@context": "https://schema.org",
    "@type": "MobileApplication",
    name: "Barfi",
    alternateName: ["برفی", "برفي"],
    url,
    description,
    inLanguage: ["fa-AF", "ps-AF"],
    applicationCategory: "EducationalApplication",
    operatingSystem: "Android, iOS (web app), Web",
    image: `${SITE_URL}/barfi-wave.webp`,
    installUrl: BARFI.store,
    sameAs: [BARFI.repo, BARFI.web],
    author: { "@id": `${SITE_URL}/#org` },
    publisher: { "@id": `${SITE_URL}/#org` },
    audience: { "@type": "EducationalAudience", educationalRole: "student" },
    teaches: ["Programming", "Data structures and algorithms", "English language", "English alphabet for children"],
    availableLanguage: lang,
  };
}

export function datasetsJsonLd(url: string, names: Record<string, { name: string; desc: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    itemListElement: datasets.map((d, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Dataset",
        name: `${d.en} (${names[d.key].name})`,
        description: `${names[d.key].desc} ${d.en} dataset by Laal Community.`,
        url: d.site ?? d.repo,
        sameAs: d.repo,
        creator: { "@id": `${SITE_URL}/#org` },
        inLanguage: d.langs ? ["fa", "ps", "en"] : ["fa"],
        spatialCoverage: d.key === "countries" ? undefined : { "@type": "Place", name: "Afghanistan" },
        ...(d.api ? { distribution: [{ "@type": "DataDownload", encodingFormat: "application/json", contentUrl: d.api }] } : {}),
      },
    })),
  };
}

export function npmJsonLd(url: string, pkgs: Record<string, { title: string; desc: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    itemListElement: packages.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "SoftwareSourceCode",
        name: p.name,
        description: `${pkgs[p.key].title}: ${pkgs[p.key].desc}`,
        url: p.npm,
        codeRepository: p.repo,
        programmingLanguage: ["TypeScript", "JavaScript"],
        runtimePlatform: "Node.js",
        license: `https://opensource.org/licenses/${p.license}`,
        version: p.version,
        author: { "@id": `${SITE_URL}/#org` },
      },
    })),
  };
}

export function storeJsonLd(url: string, apps: Record<string, { name: string; desc: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    url,
    itemListElement: storeApps.map((a, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": a.key === "barfi" ? "MobileApplication" : "WebApplication",
        name: `${a.en} (${apps[a.key].name})`,
        description: apps[a.key].desc,
        url: a.site,
        image: a.icon.startsWith("/") ? SITE_URL + a.icon : a.icon,
        applicationCategory: a.category === "learn" ? "EducationalApplication" : a.category === "work" ? "BusinessApplication" : "UtilitiesApplication",
        operatingSystem: a.key === "barfi" ? "Android, Web" : "Any (web browser)",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@id": `${SITE_URL}/#org` },
      },
    })),
  };
}

type ArticleLd = { slug: string; title: string; description: string; date: string; author: string; tags: string[]; lang: string; langs: string[] };

const articleUrl = (lang: string, slug: string) => `${SITE_URL}${lang === "fa" ? "" : `/${lang}`}/articles/${slug}`;
const LD_LANG: Record<string, string> = { fa: "fa-AF", ps: "ps-AF", en: "en" };

/** One article: schema.org Article, published by Laal Community, with its translations. */
export function articleJsonLd(a: ArticleLd, wordCountMinutes: number) {
  const url = articleUrl(a.lang, a.slug);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.date,
    inLanguage: LD_LANG[a.lang],
    keywords: a.tags.join(", "),
    timeRequired: `PT${wordCountMinutes}M`,
    image: `${SITE_URL}/laal-logo.webp`,
    author: { "@type": "Organization", name: a.author === "Laal" ? "Laal Community" : a.author, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#org` },
    isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/articles#blog` },
    workTranslation: a.langs.filter((l) => l !== a.lang).map((l) => ({ "@type": "Article", url: articleUrl(l, a.slug), inLanguage: LD_LANG[l] })),
  };
}

/** The articles page: a Blog listing every article in this language. */
export function articlesJsonLd(lang: string, url: string, name: string, description: string, list: ArticleLd[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/articles#blog`,
    url,
    name,
    description,
    inLanguage: LD_LANG[lang],
    publisher: { "@id": `${SITE_URL}/#org` },
    blogPost: list.map((a) => ({ "@type": "BlogPosting", headline: a.title, description: a.description, datePublished: a.date, url: articleUrl(lang, a.slug), keywords: a.tags.join(", ") })),
  };
}

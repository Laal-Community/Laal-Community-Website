// Articles live as MDX files in the repo: content/articles/<slug>/<lang>.mdx, one file per language.
// Each file starts with a small frontmatter block (title, description, date, author, scene, tags).
// Everything here runs on the server at build time: files are read, MDX is compiled to a function body
// (cached with "use cache"), and the page runs it with the React runtime and the custom components.
import fs from "node:fs";
import path from "node:path";
import { cacheLife } from "next/cache";
import { locales, type Locale } from "@/lib/i18n";

const DIR = path.join(process.cwd(), "content", "articles");

/** Which 3D scene (and CSS art) an article uses; set with `scene:` in the frontmatter. */
export type ArticleScene = "infra" | "gem";
const SCENES: ArticleScene[] = ["infra", "gem"];

export type ArticleMeta = {
  slug: string;
  lang: Locale;
  title: string;
  description: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  author: string;
  scene: ArticleScene;
  tags: string[];
  /** Estimated reading time in whole minutes. */
  minutes: number;
  /** Languages this article exists in. */
  langs: Locale[];
};

const unquote = (s: string) => s.trim().replace(/^(["'])([\s\S]*)\1$/, "$2");

/** A small frontmatter reader for `key: value` and `key: [a, b]` lines; all the articles need. */
export function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const data: Record<string, string | string[]> = {};
  if (!m) return { data, body: raw };
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim();
    data[kv[1]] = v.startsWith("[") && v.endsWith("]") ? v.slice(1, -1).split(",").map(unquote).filter(Boolean) : unquote(v);
  }
  return { data, body: raw.slice(m[0].length) };
}

/** Words per minute: Dari and Pashto read a little slower per word than English. */
const WPM: Record<Locale, number> = { fa: 180, ps: 170, en: 220 };

function readingMinutes(body: string, lang: Locale) {
  const text = body
    .replace(/^(import|export)\s.*$/gm, " ")
    .replace(/<\/?[A-Za-z][^>]*?>/g, (tag) => " " + (tag.match(/"([^"]*)"/g) ?? []).join(" ") + " ") // keep text in props
    .replace(/[#*>`_|{}[\]()=/\\-]/g, " ");
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  return Math.max(1, Math.round(words / WPM[lang]));
}

const file = (slug: string, lang: Locale) => path.join(DIR, slug, `${lang}.mdx`);
const validSlug = (slug: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);

function slugsOnDisk() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && validSlug(d.name)).map((d) => d.name);
}

function readMeta(slug: string, lang: Locale): ArticleMeta | null {
  if (!validSlug(slug) || !fs.existsSync(file(slug, lang))) return null;
  const { data, body } = parseFrontmatter(fs.readFileSync(file(slug, lang), "utf8"));
  const str = (k: string, fallback = "") => (typeof data[k] === "string" ? (data[k] as string) : fallback);
  const scene = str("scene", "infra") as ArticleScene;
  return {
    slug,
    lang,
    title: str("title", slug),
    description: str("description"),
    date: str("date"),
    author: str("author", "Laal"),
    scene: SCENES.includes(scene) ? scene : "infra",
    tags: Array.isArray(data.tags) ? data.tags : [],
    minutes: readingMinutes(body, lang),
    langs: locales.filter((l) => fs.existsSync(file(slug, l))),
  };
}

/** Every article in one language, newest first. */
export async function getArticles(lang: Locale): Promise<ArticleMeta[]> {
  "use cache";
  cacheLife("max");
  return slugsOnDisk()
    .map((slug) => readMeta(slug, lang))
    .filter((a): a is ArticleMeta => a !== null)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

export async function getArticle(slug: string, lang: Locale): Promise<ArticleMeta | null> {
  "use cache";
  cacheLife("max");
  return readMeta(slug, lang);
}

/** The compiled MDX of one article as a function body, ready for `run` from @mdx-js/mdx. */
export async function getArticleCode(slug: string, lang: Locale): Promise<string | null> {
  "use cache";
  cacheLife("max");
  if (!validSlug(slug) || !fs.existsSync(file(slug, lang))) return null;
  const { compile } = await import("@mdx-js/mdx");
  const { body } = parseFrontmatter(fs.readFileSync(file(slug, lang), "utf8"));
  return String(await compile(body, { outputFormat: "function-body", development: false }));
}

/** [lang, slug] pairs for every article file, for generateStaticParams. */
export function articleParams(lang: Locale) {
  return slugsOnDisk().filter((slug) => fs.existsSync(file(slug, lang))).map((slug) => ({ slug }));
}

/** Every slug with the languages it exists in, for the sitemap. */
export function allArticles() {
  return slugsOnDisk().map((slug) => {
    const meta = readMeta(slug, locales.find((l) => fs.existsSync(file(slug, l))) ?? "fa");
    return { slug, date: meta?.date ?? "", langs: meta?.langs ?? [] };
  });
}

const PS_FA_DIGITS = (n: number, lang: Locale) => new Intl.NumberFormat(lang === "en" ? "en" : "fa-AF").format(n);

/** "۷ دقیقه مطالعه" / "۷ دقیقې لوست" / "7 min read", from the dictionary's template. */
export const formatMinutes = (n: number, lang: Locale, template: string) => template.replace("{n}", PS_FA_DIGITS(n, lang));

/** Article dates: Solar Hijri with Afghan month names in Dari and Pashto, Gregorian in English. */
export function formatDate(iso: string, lang: Locale) {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  if (lang === "en") return new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(d);
  const parts = new Intl.DateTimeFormat(lang === "fa" ? "fa-AF" : "ps-AF", { calendar: "persian", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const digits = (s: string) => s.replace(/\d/g, (x) => "۰۱۲۳۴۵۶۷۸۹"[Number(x)]);
  return digits(`${get("day")} ${get("month")} ${get("year")}`);
}

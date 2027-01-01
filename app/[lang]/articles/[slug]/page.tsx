import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ArticleScene } from "@/components/article-scene";
import { ArticleEnhancer } from "@/components/article-enhancer";
import { ArticleShare } from "@/components/article-share";
import { articleComponents } from "@/components/article-mdx";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/dictionaries";
import { articleParams, formatDate, formatMinutes, getArticle, getArticleCode } from "@/lib/articles";
import { articleJsonLd } from "@/lib/site";
import { hasLocale, localeMeta, localePath, locales } from "@/lib/i18n";

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return hasLocale(params.lang) ? articleParams(params.lang) : [];
}

const HREFLANG = { fa: "fa-AF", ps: "ps-AF", en: "en" } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/articles/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) return {};
  const a = await getArticle(slug, lang);
  if (!a) return {};
  const path = `/articles/${slug}`;
  const languages: Record<string, string> = Object.fromEntries(a.langs.map((l) => [HREFLANG[l], localePath(l, path)]));
  if (a.langs.includes("fa")) languages["x-default"] = path;
  return {
    title: a.title,
    description: a.description,
    keywords: a.tags,
    authors: [{ name: "Laal Community", url: "https://github.com/Laal-Community" }],
    alternates: { canonical: localePath(lang, path), languages },
    openGraph: {
      type: "article",
      title: a.title,
      description: a.description,
      url: localePath(lang, path),
      locale: localeMeta[lang].og,
      siteName: "Laal Community",
      publishedTime: a.date,
      authors: ["Laal Community"],
      tags: a.tags,
    },
    twitter: { card: "summary_large_image", title: a.title, description: a.description },
  };
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/articles/[slug]">) {
  const { lang, slug } = await params;
  if (!hasLocale(lang)) notFound();
  const [meta, code, t] = await Promise.all([getArticle(slug, lang), getArticleCode(slug, lang), getDictionary(lang)]);
  if (!meta || !code) notFound();
  const { default: Content } = await run(code, { ...runtime, baseUrl: import.meta.url });
  const p = t.articlesPage;
  const { dir, htmlLang } = localeMeta[lang];
  const others = locales.filter((l) => l !== lang && meta.langs.includes(l));

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={articleJsonLd(meta, meta.minutes)} />
      <ArticleEnhancer />
      <div className="lc-read-track" aria-hidden="true"><div className="lc-read-bar" /></div>
      <SiteHeader />

      {/* Hero: title and meta beside the article's 3D scene */}
      <section id="hero" className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-10 pt-8 sm:px-8 sm:pt-14 lg:px-10 lg:pb-16">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[600px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[440px] w-[440px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-72 -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/20 blur-[130px] dc-pulse" />

        <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[1.08fr_.92fr] lg:gap-10">
          <div className="order-2 min-w-0 lg:order-1">
            <Link href={localePath(lang, "/articles")} className="dc-enter lc-back inline-flex items-center gap-2 text-xs font-bold text-[#BCA5A9] hover:text-white">
              <Icon name="arrow-left" className="h-3.5 w-3.5 rtl:-scale-x-100" /> {p.all}
            </Link>
            <ul className="dc-enter dc-delay-1 mt-6 flex flex-wrap gap-2" aria-label={p.tags}>
              {meta.tags.map((tag) => (
                <li key={tag} className="rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-3 py-1.5 text-[11px] font-bold text-[#fb737d]">{tag}</li>
              ))}
            </ul>
            <h1 className="lc-article-title mt-6 text-[2.05rem] font-black leading-[1.6] tracking-tight sm:text-5xl sm:leading-[1.5]">
              <span className="dc-line-mask"><span className="dc-hline">{meta.title}</span></span>
            </h1>
            <p className="dc-rise mt-6 max-w-xl text-sm leading-9 text-[#BCA5A9] sm:text-base sm:leading-9" style={{ animationDelay: ".35s" }}>{meta.description}</p>
            <div className="dc-rise mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-[#AA9297]" style={{ animationDelay: ".5s" }}>
              <span className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/laal-logo-sm.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full border border-white/10 bg-[#160B0D] object-contain p-0.5" />
                <span><span className="sr-only">{p.by} </span><strong className="font-extrabold text-[#F5E8EA]">{meta.author}</strong></span>
              </span>
              <time dateTime={meta.date}>{formatDate(meta.date, lang)}</time>
              <span className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#FF3B5C]" />{formatMinutes(meta.minutes, lang, p.minRead)}</span>
              {others.length > 0 && (
                <span className="flex items-center gap-2">
                  <span>{p.alsoIn}</span>
                  {others.map((l) => (
                    <a key={l} href={localePath(l, `/articles/${slug}`)} hrefLang={localeMeta[l].htmlLang} lang={localeMeta[l].htmlLang}
                      className="rounded-lg border border-white/10 bg-white/[.04] px-2.5 py-1 font-bold text-[#E5D6D9] hover:border-[#FF3B5C]/40 hover:text-white">
                      {localeMeta[l].label}
                    </a>
                  ))}
                </span>
              )}
            </div>
          </div>
          <div className="order-1 mx-auto w-full max-w-[340px] sm:max-w-[440px] lg:order-2 lg:max-w-none">
            <ArticleScene scene={meta.scene} className="lc-scene-hero aspect-square w-full" />
          </div>
        </div>
        <a href="#read" className="mx-auto mt-6 hidden w-fit flex-col items-center gap-2 text-[10px] font-bold tracking-[.25em] text-[#786065] sm:flex" aria-label={p.start}>
          <span className="dc-mouse"><span className="dc-mouse-dot" /></span>
        </a>
      </section>

      {/* The article */}
      <article id="read" className="relative px-5 pb-16 sm:px-8 lg:px-10">
        <div data-article-body className="lc-prose mx-auto max-w-3xl">
          <Content components={articleComponents(lang, t, meta.title)} />
        </div>

        <footer className="mx-auto mt-16 max-w-3xl border-t border-white/[.08] pt-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <ul className="flex flex-wrap gap-2" aria-label={p.tags}>
              {meta.tags.map((tag) => <li key={tag} className="rounded-lg bg-white/[.06] px-3 py-1.5 text-[11px] font-semibold text-[#c9b5b9]">#{tag}</li>)}
            </ul>
            <ArticleShare title={meta.title} label={p.share} copied={p.copied} />
          </div>
          <Link href={localePath(lang, "/articles")} className="dc-card mt-8 flex items-center justify-between gap-4 rounded-2xl border border-white/[.08] bg-[#160B0D] p-5">
            <span>
              <span className="block text-[10px] font-extrabold tracking-[.22em] text-[#FB515F]" dir="ltr">LAAL ARTICLES</span>
              <span className="mt-1 block text-base font-extrabold">{p.all}</span>
            </span>
            <Icon name="arrow-left" className="h-5 w-5 text-[#FB5562] ltr:-scale-x-100" />
          </Link>
        </footer>
      </article>

      {/* Reading progress ring; also goes back to the top */}
      <a href="#hero" className="lc-read-ring" aria-label={p.toTop} data-on="0">
        <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" className="lc-read-ring-bg" /><circle cx="24" cy="24" r="21" className="lc-read-ring-fg" pathLength={1} /></svg>
        <Icon name="chevron-up" className="h-4 w-4" />
      </a>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { MotionEnhancer } from "@/components/motion-enhancer";
import { ArticleScene } from "@/components/article-scene";
import { ArticleArt } from "@/components/article-art";
import { Icon } from "@/components/icon";
import { Count } from "@/components/count";
import { JsonLd } from "@/components/json-ld";
import { getDictionary } from "@/dictionaries";
import { formatDate, formatMinutes, getArticles, type ArticleMeta } from "@/lib/articles";
import { articlesJsonLd, languagesFor, SITE_URL } from "@/lib/site";
import { hasLocale, localeMeta, localePath, type Locale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/articles">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.articlesTitle,
    description: t.meta.articlesDescription,
    alternates: { canonical: localePath(lang, "/articles"), languages: languagesFor("/articles") },
    openGraph: { title: `${t.meta.articlesTitle} | Laal Community`, description: t.meta.articlesDescription, url: localePath(lang, "/articles") },
  };
}

function Meta({ a, lang, minRead }: { a: ArticleMeta; lang: Locale; minRead: string }) {
  return (
    <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#AA9297]">
      <time dateTime={a.date}>{formatDate(a.date, lang)}</time>
      <span className="flex items-center gap-1.5"><span className="h-1 w-1 rounded-full bg-[#FF3B5C]" />{formatMinutes(a.minutes, lang, minRead)}</span>
    </span>
  );
}

export default async function ArticlesPage({ params }: PageProps<"/[lang]/articles">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [t, list] = await Promise.all([getDictionary(lang), getArticles(lang)]);
  const p = t.articlesPage;
  const { dir, htmlLang } = localeMeta[lang];
  const [latest, ...rest] = list;
  const count = new Intl.NumberFormat(lang === "en" ? "en" : "fa-AF").format(list.length);

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={articlesJsonLd(lang, SITE_URL + localePath(lang, "/articles"), t.meta.articlesTitle, t.meta.articlesDescription, list)} />
      <MotionEnhancer />
      <SiteHeader />

      {/* Hero with the 3D ruby and its orbiting pages */}
      <section id="hero" className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pt-16 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[560px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-56 -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/20 blur-[130px] dc-pulse" />
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="dc-enter order-2 min-w-0 lg:order-1">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {p.badge}
            </div>
            <h1 className="text-[2.3rem] font-black leading-[1.55] tracking-tight sm:text-5xl">
              {p.titleA}
              <span className="dc-gradient-text block">{p.titleB}</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-9 text-[#BCA5A9]">{p.text}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {latest && (
                <Link href={localePath(lang, `/articles/${latest.slug}`)} data-magnetic
                  className="dc-button dc-shine dc-cta-glow relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
                  {p.readLatest} <Icon name="arrow-left" className="h-4 w-4 ltr:-scale-x-100" />
                </Link>
              )}
              <span className="rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-xs font-bold text-[#E5D6D9]">
                <Count value={count} /> {p.countLabel[new Intl.PluralRules(lang === "en" ? "en" : "fa").select(list.length) === "one" ? "one" : "other"]}
              </span>
            </div>
          </div>
          <div className="order-1 mx-auto w-full max-w-[320px] sm:max-w-[420px] lg:order-2 lg:max-w-[540px]">
            <ArticleScene scene="gem" className="lc-scene-hero aspect-square w-full" />
          </div>
        </div>
      </section>

      {/* Latest article */}
      {latest ? (
        <section className="relative mx-auto max-w-7xl px-5 pb-10 sm:px-8 lg:px-10">
          <p className="mb-5 text-[10px] font-extrabold tracking-[.24em] text-[#FB515F]">{p.latest}</p>
          <Link href={localePath(lang, `/articles/${latest.slug}`)}
            className="lc-feature group relative grid items-center gap-6 overflow-hidden rounded-[2rem] border border-white/[.08] bg-[#160B0D] p-6 sm:p-10 md:grid-cols-[1.2fr_.8fr]">
            <div className="dc-grid pointer-events-none absolute inset-0 opacity-40" />
            <div className="lc-feature-glow pointer-events-none absolute -top-24 h-72 w-72 rounded-full bg-[#C8102E]/25 blur-[90px]" />
            <div className="relative">
              <span className="flex flex-wrap gap-2">
                {latest.tags.slice(0, 3).map((tag) => <span key={tag} className="rounded-full bg-white/[.06] px-3 py-1 text-[10px] font-bold text-[#c9b5b9]">{tag}</span>)}
              </span>
              <h2 className="mt-5 text-2xl font-black leading-[1.6] tracking-tight sm:text-4xl sm:leading-[1.5]">{latest.title}</h2>
              <p className="mt-3 max-w-xl text-sm leading-8 text-[#AA9297]">{latest.description}</p>
              <div className="mt-5"><Meta a={latest} lang={lang} minRead={p.minRead} /></div>
              <span className="dc-button dc-shine relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3 text-sm font-extrabold text-white">
                {p.read} <Icon name="arrow-left" className="h-4 w-4 transition group-hover:-translate-x-1 ltr:-scale-x-100 ltr:group-hover:translate-x-1" />
              </span>
            </div>
            <div className="lc-feature-art relative grid h-56 place-items-center sm:h-72">
              <ArticleArt scene={latest.scene} className="lc-art-lg" />
            </div>
          </Link>
        </section>
      ) : (
        <p className="mx-auto max-w-7xl px-5 pb-16 text-sm text-[#AA9297] sm:px-8 lg:px-10">{p.empty}</p>
      )}

      {/* The rest */}
      {rest.length > 0 && (
        <section className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.allEyebrow} title={p.all} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => (
              <article key={a.slug} className="dc-card rounded-3xl border border-white/[.08] bg-[#160B0D]">
                <Link href={localePath(lang, `/articles/${a.slug}`)} className="block p-6">
                  <div className="grid h-40 place-items-center"><ArticleArt scene={a.scene} /></div>
                  <h3 className="mt-4 text-lg font-extrabold leading-8">{a.title}</h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-7 text-[#AA9297]">{a.description}</p>
                  <div className="mt-4"><Meta a={a} lang={lang} minRead={p.minRead} /></div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Call to action */}
      <section className="relative mt-10 border-t border-white/[.06] bg-[#14090b] py-20 sm:py-24">
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
          <h2 className="text-3xl font-black leading-[1.6] tracking-tight text-[#FED1DA] sm:text-4xl">{p.moreTitle}</h2>
          <p className="mt-4 max-w-xl text-sm leading-8 text-[#AA9297]">{p.moreText}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={localePath(lang, "/ideas")} className="dc-button dc-shine relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
              {p.moreCta} <Icon name="lightbulb" />
            </Link>
            <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
              {p.support.github} <Icon name="arrow-up-right" />
            </a>
          </div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

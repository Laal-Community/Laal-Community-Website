import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { MotionEnhancer } from "@/components/motion-enhancer";
import { StoreGrid, StoreRing, StoreShelf, type StoreText } from "@/components/store-scenes";
import { Icon } from "@/components/icon";
import { getDictionary } from "@/dictionaries";
import { storeApps } from "@/lib/store";
import { BARFI, languagesFor, storeJsonLd, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/store">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.storeTitle,
    description: t.meta.storeDescription,
    alternates: { canonical: localePath(lang, "/store"), languages: languagesFor("/store") },
    openGraph: { title: `${t.meta.storeTitle} | Laal Community`, description: t.meta.storeDescription, url: localePath(lang, "/store") },
  };
}

export default async function StorePage({ params }: PageProps<"/[lang]/store">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.storePage;
  const { dir, htmlLang } = localeMeta[lang];
  const text: StoreText = { search: p.search, all: p.all, get: p.get, web: p.web, code: p.code, offline: p.offline, free: p.free, noResults: p.noResults, cats: p.cats, apps: p.apps };
  const barfi = p.apps.barfi;

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={storeJsonLd(SITE_URL + localePath(lang, "/store"), p.apps)} />
      <MotionEnhancer />
      <SiteHeader />

      {/* Hero with the 3D ring of apps */}
      <section id="hero" className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-12 pt-10 sm:px-8 sm:pt-16 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[560px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-56 -z-10 h-[360px] w-[360px] rounded-full bg-[#4f9ee8]/10 blur-[130px] dc-pulse" />
        <div className="dc-enter grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div className="order-2 min-w-0 lg:order-1">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {p.badge}
            </div>
            <h1 className="text-[2.3rem] font-black leading-[1.55] tracking-tight sm:text-5xl">
              {p.titleA}
              <span className="dc-gradient-text block">{p.titleB}</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-9 text-[#BCA5A9]">{p.text}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#apps" data-magnetic className="dc-button dc-shine dc-cta-glow relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
                {p.gridTitle} <Icon name="arrow-down" />
              </a>
            </div>
            <dl className="mt-9 grid max-w-md grid-cols-3 gap-3">
              {p.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/[.08] bg-[#160B0D] px-4 py-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-black text-white">{s.value}</dd>
                  <dd className="mt-1 text-[11px] text-[#AA9297]">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="order-1 min-w-0 lg:order-2">
            <StoreRing apps={storeApps} />
          </div>
        </div>
      </section>

      {/* Featured: Barfi */}
      <section className="relative mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="dc-featured group relative grid items-center gap-6 overflow-hidden rounded-[2rem] border border-white/10 p-7 sm:p-10 md:grid-cols-[1.1fr_.9fr]">
          <div className="relative">
            <p className="text-[10px] font-extrabold tracking-[.25em] text-[#a9cdf2]" dir="ltr">{p.featuredEyebrow}</p>
            <h2 className="mt-3 text-3xl font-black leading-[1.6] text-white sm:text-4xl">{p.featuredTitle}: {barfi.name}</h2>
            <p className="mt-3 max-w-md text-sm leading-8 text-white/75">{p.featuredText}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={BARFI.store} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#0b1a2c]">
                {p.featuredCta} <Icon name="arrow-up-right" />
              </a>
              <a href={BARFI.web} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white">
                {p.web}
              </a>
              <Link href={localePath(lang, "/barfi")} className="dc-button inline-flex items-center gap-2 rounded-full px-3 py-3 text-sm font-bold text-white/80 underline-offset-4 hover:underline">
                {t.barfi.more}
              </Link>
            </div>
          </div>
          <div className="dc-featured-art relative h-56 sm:h-72">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/barfi-wave.webp" alt={t.barfi.alt} className="absolute inset-0 m-auto h-full w-auto object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.45)]" />
          </div>
        </div>
      </section>

      {/* Pinned coverflow shelf */}
      <section className="relative pt-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.galleryEyebrow} title={p.galleryTitle} description={p.galleryText} />
        </div>
        <StoreShelf apps={storeApps} text={text} rtl={dir === "rtl"} />
      </section>

      {/* All apps */}
      <section id="apps" className="relative border-t border-white/[.06] bg-[#12080a] py-20 sm:py-28">
        <div className="dc-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.gridEyebrow} title={p.gridTitle} description={p.gridText} />
          <div className="mt-10"><StoreGrid apps={storeApps} text={text} /></div>
          <div className="mt-10 flex items-start gap-4 rounded-2xl border border-white/[.08] bg-[#160B0D] p-5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#FF3B5C]/25 bg-[#FF3B5C]/10 text-[#FB5562]"><Icon name="lightbulb" /></span>
            <div>
              <h3 className="text-sm font-extrabold">{p.installTitle}</h3>
              <p className="mt-1 text-xs leading-7 text-[#AA9297]">{p.installText}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="relative border-t border-white/[.06] bg-[#14090b] py-20 sm:py-24">
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
          <h2 className="text-3xl font-black leading-[1.6] tracking-tight text-[#FED1DA] sm:text-4xl">{p.ctaTitle}</h2>
          <p className="mt-4 max-w-xl text-sm leading-8 text-[#AA9297]">{p.ctaText}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={localePath(lang, "/ideas")} className="dc-button dc-shine relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
              {p.ctaIdea} <Icon name="lightbulb" />
            </Link>
            <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
              {p.ctaGithub} <Icon name="arrow-up-right" />
            </a>
          </div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

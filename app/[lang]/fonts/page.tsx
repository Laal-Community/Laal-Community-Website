import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { FontTester } from "@/components/font-tester";
import { FontScene } from "@/components/font-scene";
import { Icon } from "@/components/icon";
import { getDictionary } from "@/dictionaries";
import { fonts, fontFaceCss } from "@/lib/fonts";
import { languagesFor } from "@/lib/site";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/fonts">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.fontsTitle,
    description: t.meta.fontsDescription,
    alternates: { canonical: localePath(lang, "/fonts"), languages: languagesFor("/fonts") },
    openGraph: { title: `${t.meta.fontsTitle} | Laal Community`, description: t.meta.fontsDescription, url: localePath(lang, "/fonts") },
  };
}

export default async function FontsPage({ params }: PageProps<"/[lang]/fonts">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.fontsPage;
  const { dir, htmlLang } = localeMeta[lang];
  const faces = fonts.map((f) => `@font-face{font-family:"${f.family}";src:url("${f.local}") format("woff2");font-display:swap}`).join("");

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <style>{faces}</style>
      <SiteHeader />

      <div className="dc-noise relative isolate mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[560px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-[38rem] -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/15 blur-[130px] dc-pulse" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="order-1 mx-auto w-full max-w-[300px] pt-8 sm:max-w-[400px] lg:sticky lg:top-24 lg:order-2 lg:max-w-[540px] lg:self-start lg:pt-16">
            <FontScene />
          </div>

          <div className="order-2 min-w-0 lg:order-1">
        <section className="dc-enter pb-14 pt-2 sm:pt-16 lg:pb-20 lg:pt-24">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
            {p.badge}
          </div>
          <h1 className="max-w-3xl text-[2.3rem] font-black leading-[1.55] tracking-tight sm:text-5xl">
            {p.titleA}
            <span className="dc-gradient-text block">{p.titleB}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-sm leading-9 text-[#BCA5A9]">{p.text}</p>
          <p className="mt-6 inline-flex max-w-2xl items-start gap-2 rounded-2xl border border-white/[.08] bg-[#160B0D] px-4 py-3 text-xs leading-7 text-[#e0cfd2]">
            <Icon name="arrow-up-right" className="mt-1.5 h-3.5 w-3.5 shrink-0 text-[#FB5562]" />
            {p.gf}
          </p>
        </section>

        <section id="list" className="pb-20 sm:pb-28">
          <SectionHeading eyebrow={p.listEyebrow} title={p.listTitle} description={p.listText} />
          <div className="mt-12 space-y-8">
            {fonts.map((f) => {
              const x = p.fonts[f.key];
              return (
                <article key={f.key} style={{ ["--acc" as string]: f.accent }} data-font={f.key}
                  className="dc-font-card dc-card flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/[.08] bg-[#160B0D] p-6 sm:p-7">
                  <div className={`dc-font-spec dc-font-spec-${f.key} relative -mx-6 -mt-6 mb-7 overflow-hidden px-6 py-10 sm:-mx-7 sm:-mt-7 sm:px-7 sm:py-12`} dir="rtl">
                    <span className="dc-font-spec-tag absolute top-4 font-mono text-[10px] font-bold tracking-[.2em]" dir="ltr">{f.family.toUpperCase()}</span>
                    <p className="dc-font-spec-word text-center text-white" style={{ fontFamily: `"${f.family}", sans-serif` }}>
                      {x.specB ? `${x.specA} ${x.specB}` : x.specA}
                    </p>
                    <p className="dc-font-spec-abc mt-5 text-center" style={{ fontFamily: `"${f.family}", sans-serif` }}>ا ب پ ت ث ج چ ح خ د ذ ر ز ژ س ش ص ض ط ظ ع غ ف ق ک گ ل م ن و ه ی</p>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-[#786065]" dir="ltr">{f.en}</p>
                      <h3 className="mt-1 text-2xl font-extrabold">{x.name}</h3>
                    </div>
                    <span className="flex shrink-0 gap-1.5">
                      <span className="rounded-full border border-[#fb6183]/30 bg-[#7D0A24]/10 px-3 py-1 font-mono text-[10px] font-bold text-[#fc9cb1]" dir="ltr">v{f.version}</span>
                      <span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1 font-mono text-[10px] font-bold text-[#c9b5b9]" dir="ltr">{f.license}</span>
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-7 text-[#AA9297]">{x.desc}</p>
                  <ul className="mt-4 space-y-2">
                    {x.points.map((pt) => (
                      <li key={pt} className="flex gap-2 text-xs leading-6 text-[#d6c3c6]">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: f.accent }} />{pt}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-[10px] font-extrabold tracking-[.2em] text-[#FB515F]">{p.tryLabel}</p>
                  <div className="mt-3"><FontTester family={f.family} sample={x.sample} size={f.size} label={`${p.tryLabel}: ${x.name}`} /></div>
                  <pre className="mt-5 overflow-x-auto rounded-2xl border border-white/[.06] bg-[#0b0506] p-4 font-mono text-[11px] leading-6 text-[#E8D7DA]" dir="ltr"><code>{fontFaceCss(f)}</code></pre>
                  <div className="mt-auto flex flex-wrap gap-2 pt-6">
                    <a href={f.release} target="_blank" rel="noreferrer"
                      className="dc-button dc-shine relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-4 py-2.5 text-xs font-extrabold text-white">
                      {p.download} <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </a>
                    <a href={f.site} target="_blank" rel="noreferrer"
                      className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs font-bold text-[#e0cfd2] hover:bg-white/[.08]">
                      {p.site} <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </a>
                    <a href={f.repo} target="_blank" rel="noreferrer" aria-label={`${p.code}: ${f.en}`}
                      className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs font-bold text-[#e0cfd2] hover:bg-white/[.08]">
                      <Icon name="code" /> {p.code}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
          </div>
        </div>
      </div>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

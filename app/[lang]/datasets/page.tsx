import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { DatasetScene } from "@/components/dataset-scene";
import { Icon } from "@/components/icon";
import { Count } from "@/components/count";
import { getDictionary } from "@/dictionaries";
import { datasets } from "@/lib/datasets";
import { languagesFor, datasetsJsonLd, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/datasets">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.datasetsTitle,
    description: t.meta.datasetsDescription,
    alternates: { canonical: localePath(lang, "/datasets"), languages: languagesFor("/datasets") },
    openGraph: { title: `${t.meta.datasetsTitle} | Laal Community`, description: t.meta.datasetsDescription, url: localePath(lang, "/datasets") },
  };
}

export default async function DatasetsPage({ params }: PageProps<"/[lang]/datasets">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.datasetsPage;
  const names = t.ecosystem.datasets;
  const { dir, htmlLang } = localeMeta[lang];

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={datasetsJsonLd(SITE_URL + localePath(lang, "/datasets"), names)} />
      <SiteHeader />

      {/* Hero with the 3D dataset icon */}
      <section className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-20 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[520px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-40 -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/15 blur-[130px] dc-pulse" />

        <div className="dc-enter grid items-center gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="order-2 lg:order-1">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {p.badge}
            </div>
            <h1 className="text-[2.3rem] font-black leading-[1.55] tracking-tight sm:text-5xl">
              {p.titleA}
              <span className="dc-gradient-text block">{p.titleB}</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-9 text-[#BCA5A9]">{p.text}</p>
            <dl className="mt-9 grid max-w-md grid-cols-3 gap-3">
              {p.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/[.08] bg-[#160B0D] px-4 py-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-black text-white"><Count value={s.value} /></dd>
                  <dd className="mt-1 text-[11px] text-[#AA9297]">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="order-1 mx-auto w-full max-w-[300px] sm:max-w-[400px] lg:order-2 lg:max-w-[520px]">
            <DatasetScene />
          </div>
        </div>
      </section>

      {/* Why datasets matter */}
      <section className="relative border-y border-white/[.06] bg-[#12080a] py-20 sm:py-28">
        <div className="dc-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.whyEyebrow} title={p.whyTitle} description={p.whyText} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {p.why.map((w, i) => (
              <article key={w.title} className="dc-card flex gap-5 rounded-2xl border border-white/[.08] bg-[#160B0D] p-6">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#FF3B5C]/25 bg-gradient-to-br from-[#FF3B5C]/15 to-[#C8102E]/10 text-[#FB5562]">
                  <Icon name={w.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-mono text-[10px] text-[#786065]">0{i + 1}</p>
                  <h3 className="mt-1 text-lg font-extrabold">{w.title}</h3>
                  <p className="mt-2 text-xs leading-7 text-[#AA9297]">{w.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* The datasets */}
      <section id="list" className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <SectionHeading eyebrow={p.listEyebrow} title={p.listTitle} description={p.listText} />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map((d) => {
            const x = names[d.key];
            return (
              <article key={d.repo} className="dc-card flex flex-col rounded-2xl border border-white/[.08] bg-[#160B0D] p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#FF3B5C]/25 bg-gradient-to-br from-[#FF3B5C]/15 to-[#C8102E]/10 text-[#FB5562]"><Icon name="list" className="h-5 w-5" /></span>
                  <span className="rounded-full border border-[#fb6183]/30 bg-[#7D0A24]/10 px-3 py-1 text-[10px] font-bold text-[#fc9cb1]">{x.stat}</span>
                </div>
                <p className="mt-6 text-[9px] font-bold tracking-[.15em] text-[#8F777C]" dir="ltr">{d.en}</p>
                <h3 className="mt-2 text-lg font-extrabold">{x.name}</h3>
                <p className="mt-2 flex-1 text-xs leading-7 text-[#AA9297]">{x.desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <span className="rounded-md bg-white/[.06] px-2 py-0.5 text-[10px] text-[#c9b5b9]" dir="ltr">{d.format}</span>
                  {d.langs && <span className="rounded-md bg-white/[.06] px-2 py-0.5 text-[10px] text-[#c9b5b9]">{p.langs}</span>}
                  {!d.site && <span className="rounded-md bg-[#FF3B5C]/10 px-2 py-0.5 text-[10px] font-bold text-[#fb737d]">{p.draft}</span>}
                </div>
                <div className="mt-6 flex gap-2">
                  {d.site && (
                    <a href={d.site} target="_blank" rel="noreferrer" className="dc-button dc-shine relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-4 py-2.5 text-xs font-extrabold text-white">
                      {p.view} <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {d.api && (
                    <a href={d.api} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[.04] px-3.5 font-mono text-[11px] font-bold text-[#e0cfd2] hover:bg-white/[.08]" dir="ltr">
                      {p.api}
                    </a>
                  )}
                  <a href={d.repo} target="_blank" rel="noreferrer" aria-label={`${p.code}: ${x.name}`}
                    className={`dc-button inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-3.5 py-2.5 text-xs font-bold text-[#e0cfd2] hover:bg-white/[.08] ${d.site ? "" : "flex-1"}`}>
                    <Icon name="code" />{d.site ? "" : p.code}
                  </a>
                </div>
              </article>
            );
          })}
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

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { NpmScene } from "@/components/npm-scene";
import { NpmEnhancer } from "@/components/npm-enhancer";
import { Icon } from "@/components/icon";
import { Count } from "@/components/count";
import { getDictionary } from "@/dictionaries";
import { packages, installAll, NPM_ORG_URL } from "@/lib/packages";
import { languagesFor, npmJsonLd, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/npm">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.npmTitle,
    description: t.meta.npmDescription,
    alternates: { canonical: localePath(lang, "/npm"), languages: languagesFor("/npm") },
    openGraph: { title: `${t.meta.npmTitle} | Laal Community`, description: t.meta.npmDescription, url: localePath(lang, "/npm") },
  };
}

function NpmMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z" />
    </svg>
  );
}

export default async function NpmPage({ params }: PageProps<"/[lang]/npm">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.npmPage;
  const { dir, htmlLang } = localeMeta[lang];

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={npmJsonLd(SITE_URL + localePath(lang, "/npm"), p.pkgs)} />
      <NpmEnhancer />
      <SiteHeader />

      {/* Hero and package list; the 3D npm mark stays pinned beside them on wide screens */}
      <div className="dc-noise relative isolate mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[560px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-[38rem] -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/15 blur-[130px] dc-pulse" />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-12">
          <div className="order-1 mx-auto w-full max-w-[300px] pt-8 sm:max-w-[400px] lg:sticky lg:top-24 lg:order-2 lg:max-w-[540px] lg:self-start lg:pt-16">
            <NpmScene />
          </div>

          <div className="order-2 min-w-0 lg:order-1">
            <section className="dc-enter pb-14 pt-2 sm:pt-16 lg:pb-20 lg:pt-24">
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
                <a href={NPM_ORG_URL} target="_blank" rel="noreferrer" data-magnetic
                  className="dc-button dc-shine dc-cta-glow relative inline-flex items-center gap-2.5 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
                  <NpmMark className="h-4 w-4" /> {p.orgCta} <Icon name="arrow-up-right" />
                </a>
                <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer"
                  className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
                  {p.githubCta} <Icon name="arrow-up-right" />
                </a>
              </div>

              <button type="button" data-copy={installAll} data-copied={p.copied}
                className="dc-npm-copy group mt-6 flex w-full max-w-lg items-center gap-3 rounded-xl border border-white/[.08] bg-[#160B0D] px-4 py-3 text-start" aria-label={`${p.copy}: ${installAll}`}>
                <span className="font-mono text-xs text-[#FB5562]" dir="ltr">$</span>
                <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-[#e0cfd2]" dir="ltr">{installAll}</code>
                <span data-copy-label className="shrink-0 rounded-md bg-white/[.06] px-2 py-1 text-[10px] font-bold text-[#c9b5b9]">{p.copy}</span>
              </button>

              <dl className="mt-9 grid max-w-md grid-cols-3 gap-3">
                {p.stats.map((s) => (
                  <div key={s.label} className="rounded-2xl border border-white/[.08] bg-[#160B0D] px-4 py-4">
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="text-2xl font-black text-white"><Count value={s.value} /></dd>
                    <dd className="mt-1 text-[11px] text-[#AA9297]">{s.label}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section id="list" className="pb-20 sm:pb-28">
              <SectionHeading eyebrow={p.listEyebrow} title={p.listTitle} description={p.listText} />
              <div className="dc-npm-stack mt-12 space-y-6">
                {packages.map((pkg, i) => {
                  const x = p.pkgs[pkg.key];
                  const cmd = `npm i ${pkg.name}`;
                  return (
                    <article key={pkg.name} data-accent={pkg.accent} style={{ ["--acc" as string]: pkg.accent }}
                      className="dc-npm-card dc-card rounded-3xl border border-white/[.08] bg-[#160B0D] p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <span className="dc-npm-badge grid h-12 w-12 place-items-center rounded-xl border text-white"><NpmMark className="h-6 w-6" /></span>
                        <span className="flex gap-1.5">
                          <span className="rounded-full border border-[#fb6183]/30 bg-[#7D0A24]/10 px-3 py-1 font-mono text-[10px] font-bold text-[#fc9cb1]" dir="ltr">v{pkg.version}</span>
                          <span className="rounded-full border border-white/10 bg-white/[.04] px-3 py-1 font-mono text-[10px] font-bold text-[#c9b5b9]" dir="ltr">{pkg.license}</span>
                        </span>
                      </div>
                      <p className="mt-6 font-mono text-[10px] text-[#786065]" dir="ltr">0{i + 1} · {pkg.name}</p>
                      <h3 className="mt-1 text-xl font-extrabold">{x.title}</h3>
                      <p className="mt-2 text-xs leading-7 text-[#AA9297]">{x.desc}</p>
                      <div className="mt-4 flex flex-wrap gap-1.5" dir="ltr">
                        {pkg.tags.map((tag) => <span key={tag} className="rounded-md bg-white/[.06] px-2 py-0.5 text-[10px] text-[#c9b5b9]">{tag}</span>)}
                      </div>
                      <pre className="dc-npm-code mt-5 overflow-x-auto rounded-2xl border border-white/[.06] bg-[#0b0506] p-4 font-mono text-[11px] leading-6 text-[#E8D7DA]" dir="ltr"><code>{pkg.example}</code></pre>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <button type="button" data-copy={cmd} data-copied={p.copied} aria-label={`${p.copy}: ${cmd}`}
                          className="dc-button dc-npm-copy flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-3.5 py-2.5 text-start hover:bg-white/[.08]">
                          <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-[#e0cfd2]" dir="ltr">{cmd}</code>
                          <span data-copy-label className="shrink-0 text-[10px] font-bold text-[#FB5562]">{p.copy}</span>
                        </button>
                        <a href={pkg.npm} target="_blank" rel="noreferrer"
                          className="dc-button dc-shine relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-4 py-2.5 text-xs font-extrabold text-white">
                          {p.viewNpm} <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
                        </a>
                        <a href={pkg.repo} target="_blank" rel="noreferrer" aria-label={`${p.viewCode}: ${pkg.name}`}
                          className="dc-button inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/[.04] px-3.5 py-2.5 text-xs font-bold text-[#e0cfd2] hover:bg-white/[.08]">
                          <Icon name="code" />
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

      {/* Giant sliding line */}
      <div aria-hidden="true" className="dc-npm-marquee-wrap relative overflow-hidden border-y border-white/[.06] bg-[#12080a] py-8" dir="ltr">
        <p data-marquee="fwd" className="dc-npm-marquee whitespace-nowrap font-mono text-5xl font-black sm:text-7xl">
          npm i @laal · npm i @laal · npm i @laal · npm i @laal · npm i @laal · npm i @laal
        </p>
        <p data-marquee="rev" className="dc-npm-marquee dc-npm-marquee-ghost mt-2 whitespace-nowrap font-mono text-5xl font-black sm:text-7xl">
          dari · pashto · english · open source · dari · pashto · english · open source
        </p>
      </div>

      {/* Pinned terminal: types the install as you scroll */}
      <section className="dc-npm-pin relative hidden lg:block">
        <div className="dc-npm-pin-inner sticky top-0 flex min-h-screen items-center">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-10">
            <div>
              <SectionHeading eyebrow={p.pinEyebrow} title={p.pinTitle} description={p.pinText} />
              <ol className="mt-8 space-y-3" data-no-reveal>
                {p.steps.map((s, i) => (
                  <li key={s.title} data-step={i} className="dc-npm-step flex gap-4 rounded-2xl border border-white/[.08] bg-[#160B0D] p-4">
                    <span className="dc-npm-step-num grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold">0{i + 1}</span>
                    <div>
                      <h3 className="text-sm font-extrabold">{s.title}</h3>
                      <p className="mt-1 text-xs leading-6 text-[#AA9297]">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="dc-npm-term overflow-hidden rounded-3xl border border-white/10 bg-[#0b0506] shadow-[0_40px_120px_-30px_rgba(200,16,46,.55)]" dir="ltr">
              <div className="flex items-center gap-2 border-b border-white/[.08] px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ms-3 font-mono text-[10px] text-[#786065]">~/my-app — zsh</span>
              </div>
              <div className="min-h-[300px] p-5 font-mono text-[11px] leading-7 sm:text-xs">
                <p className="break-all text-[#E8D7DA]"><span className="text-[#FB5562]">➜ </span><span className="text-[#fc9cb1]">~/my-app </span><span data-type={installAll}>{installAll}</span><span className="dc-npm-caret" /></p>
                {packages.map((pkg) => (
                  <p key={pkg.name} data-line className="dc-npm-line text-[#BCA5A9]">
                    <span className="text-[#28c840]">+ </span>{pkg.name}<span className="text-[#786065]">@{pkg.version}</span>
                  </p>
                ))}
                <p data-line className="dc-npm-line text-[#BCA5A9]">added 3 packages, audited 4 packages in 1s</p>
                <p data-line className="dc-npm-line text-[#28c840]">found 0 vulnerabilities</p>
                <p data-line className="dc-npm-line mt-2 text-[#ffc77a]">✨ <span dir="auto">{p.termDone}</span></p>
              </div>
              <div className="h-1 bg-white/[.05]"><div className="dc-npm-pin-bar h-full origin-left bg-gradient-to-r from-[#7D0A24] via-[#FF3B5C] to-[#C8102E]" /></div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="relative border-t border-white/[.06] bg-[#14090b] py-20 sm:py-24">
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
          <span className="dc-npm-cta-mark mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#C8102E] to-[#7D0A24] text-white shadow-[0_0_60px_rgba(200,16,46,.5)]"><NpmMark className="h-8 w-8" /></span>
          <h2 className="text-3xl font-black leading-[1.6] tracking-tight text-[#FED1DA] sm:text-4xl">{p.ctaTitle}</h2>
          <p className="mt-4 max-w-xl text-sm leading-8 text-[#AA9297]">{p.ctaText}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href={NPM_ORG_URL} target="_blank" rel="noreferrer" className="dc-button dc-shine relative inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3.5 text-sm font-extrabold text-white">
              {p.ctaOrg} <Icon name="arrow-up-right" />
            </a>
            <Link href={localePath(lang, "/ideas")} className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
              {p.ctaIdea} <Icon name="lightbulb" />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

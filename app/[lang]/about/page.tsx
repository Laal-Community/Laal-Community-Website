import { Count } from "@/components/count";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { Icon, type IconName } from "@/components/icon";
import { getDictionary } from "@/dictionaries";
import { languagesFor } from "@/lib/site";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/about">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.aboutTitle,
    description: t.meta.aboutDescription,
    alternates: { canonical: localePath(lang, "/about"), languages: languagesFor("/about") },
    openGraph: { title: `${t.meta.aboutTitle} | Laal Community`, description: t.meta.aboutDescription, url: localePath(lang, "/about") },
  };
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const a = t.aboutPage;
  const e = t.ecosystem;
  const { dir, htmlLang } = localeMeta[lang];
  const num = (v: number) => (lang === "en" ? String(v) : v.toLocaleString("fa-AF"));
  // Counted from what the site lists, so the numbers never go stale.
  const stats = [
    { value: num(Object.keys(e.datasets).length), label: a.stats.datasets },
    { value: num(Object.keys(e.apps).length + Object.keys(e.projects).length + 1), label: a.stats.tools },
    { value: num(3), label: a.stats.languages },
    { value: lang === "en" ? "100%" : "٪۱۰۰", label: a.stats.open },
  ];

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <SiteHeader />

      {/* Hero */}
      <section className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 sm:pt-20 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[460px]" />
        <div className="absolute -right-40 top-10 -z-10 h-[380px] w-[380px] rounded-full bg-[#C8102E]/15 blur-[120px]" />
        <div className="dc-enter max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
            {a.badge}
          </div>
          <h1 className="text-5xl font-black leading-[1.35] tracking-tight sm:text-7xl">
            <span className="text-[#FED1DA]">{a.titleA}</span> <span className="dc-gradient-text">{a.titleB}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-bold leading-[2] text-[#F5E8EA] sm:text-xl">{a.lead}</p>
        </div>
        <dl className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label={a.statsLabel}>
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-white/[.08] bg-[#160B0D] px-5 py-5">
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-3xl font-black text-white"><Count value={s.value} /></dd>
              <dd className="mt-1 text-xs text-[#AA9297]">{s.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Name and story */}
      <section className="relative border-y border-white/[.06] bg-[#12080a] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 md:grid-cols-2 lg:px-10">
          <article className="dc-card relative overflow-hidden rounded-3xl border border-white/[.08] bg-[#160B0D] p-7 sm:p-9">
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rotate-45 bg-gradient-to-br from-[#FF3B5C]/25 to-[#7D0A24]/5 blur-2xl" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/laal-logo.webp" alt="" width={64} height={64} loading="lazy" className="h-14 w-auto object-contain" />
            <h2 className="mt-6 text-2xl font-black">{a.nameTitle}</h2>
            <p className="mt-4 text-sm leading-9 text-[#BCA5A9]">{a.nameText}</p>
          </article>
          <article className="dc-card rounded-3xl border border-white/[.08] bg-[#160B0D] p-7 sm:p-9">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-[#FF3B5C]/25 bg-gradient-to-br from-[#FF3B5C]/15 to-[#C8102E]/10 text-[#FB5562]"><Icon name="lightbulb" className="h-6 w-6" /></span>
            <h2 className="mt-6 text-2xl font-black">{a.storyTitle}</h2>
            <p className="mt-4 text-sm leading-9 text-[#BCA5A9]">{a.storyText}</p>
          </article>
        </div>
      </section>

      {/* What we build */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
        <SectionHeading eyebrow="WHAT WE BUILD" title={a.buildTitle} />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {a.build.map((b) => (
            <Link key={b.title} href={localePath(lang, b.href)} className="dc-card group flex flex-col rounded-2xl border border-white/[.08] bg-[#160B0D] p-6 hover:border-[#FF3B5C]/30">
              <span className="grid h-11 w-11 place-items-center rounded-xl border border-[#FF3B5C]/25 bg-gradient-to-br from-[#FF3B5C]/15 to-[#C8102E]/10 text-[#FB5562]"><Icon name={b.icon as IconName} className="h-5 w-5" /></span>
              <h3 className="mt-5 text-lg font-extrabold">{b.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-7 text-[#AA9297]">{b.text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#fb737d]">{t.ecosystem.open} <Icon name="arrow-up-right" className="h-3 w-3" /></span>
            </Link>
          ))}
        </div>
      </section>

      {/* Principles and how we work */}
      <section className="relative border-y border-white/[.06] bg-[#12080a] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow="HOW WE WORK" title={a.valuesTitle} description={t.principles.description} />
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {t.principles.items.map((p, i) => (
              <li key={p.title} className="rounded-2xl border border-white/[.08] bg-[#160B0D] p-5">
                <span className="font-mono text-xs text-[#FB5562]">0{i + 1}</span>
                <h3 className="mt-3 text-sm font-extrabold">{p.title}</h3>
                <p className="mt-2 text-xs leading-7 text-[#AA9297]">{p.text}</p>
              </li>
            ))}
          </ol>
          <h3 className="mt-14 text-xl font-black">{a.workTitle}</h3>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {t.approach.steps.map((s, i) => (
              <li key={s.title} className="relative rounded-2xl border border-white/[.08] bg-[#0f0708] p-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-[#C8102E] to-[#7D0A24] text-xs font-black text-white">{num(i + 1)}</span>
                <h4 className="mt-4 text-sm font-extrabold">{s.title}</h4>
                <p className="mt-2 text-xs leading-7 text-[#AA9297]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Join */}
      <section className="relative py-20 sm:py-24">
        <div className="mx-auto flex max-w-3xl flex-col items-center px-5 text-center sm:px-8">
          <h2 className="text-3xl font-black leading-[1.6] sm:text-4xl">{a.joinTitle}</h2>
          <p className="mt-4 text-sm leading-9 text-[#BCA5A9]">{a.joinText}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-3 rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-6 py-3.5 text-sm font-extrabold text-white">
              <Icon name="code" /> {a.joinGithub}
            </a>
            <Link href={localePath(lang, "/ideas")} className="dc-button inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
              <Icon name="lightbulb" /> {a.joinIdeas}
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

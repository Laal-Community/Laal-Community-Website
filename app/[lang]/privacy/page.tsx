import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Icon } from "@/components/icon";
import { getDictionary } from "@/dictionaries";
import { languagesFor } from "@/lib/site";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

const ISSUES = "https://github.com/Laal-Community/Laal-Community-Website/issues";
const BARFI_PRIVACY = "https://barfiaf.vercel.app/privacy/";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacy">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.privacyTitle,
    description: t.meta.privacyDescription,
    alternates: { canonical: localePath(lang, "/privacy"), languages: languagesFor("/privacy") },
    openGraph: { title: `${t.meta.privacyTitle} | Laal Community`, description: t.meta.privacyDescription, url: localePath(lang, "/privacy") },
  };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacy">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.privacyPage;
  const { dir, htmlLang } = localeMeta[lang];

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <SiteHeader />
      <article className="relative mx-auto max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
          <Icon name="lock" className="h-3.5 w-3.5" /> {p.badge}
        </div>
        <h1 className="text-4xl font-black leading-[1.4] sm:text-5xl">{p.title}</h1>
        <p className="mt-3 text-xs text-[#8F777C]">{p.updated}</p>
        <p className="mt-6 text-base font-bold leading-9 text-[#F5E8EA]">{p.lead}</p>

        <section className="mt-8 rounded-2xl border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.05] p-6">
          <h2 className="text-base font-black">{p.summaryTitle}</h2>
          <ul className="mt-4 space-y-3">
            {p.summary.map((s) => (
              <li key={s} className="flex items-start gap-3 text-sm leading-8 text-[#E5D6D9]">
                <span className="mt-2.5 h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-[#FF3B5C] to-[#7D0A24]" />{s}
              </li>
            ))}
          </ul>
        </section>

        <nav className="mt-8 flex flex-wrap gap-2" aria-label={p.title}>
          {p.sections.map((s, i) => (
            <a key={s.title} href={`#s${i + 1}`} className="rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-[11px] font-bold text-[#BCA5A9] hover:text-white">{s.title}</a>
          ))}
        </nav>

        {p.sections.map((s, i) => (
          <section key={s.title} id={`s${i + 1}`} className="mt-10 scroll-mt-28">
            <h2 className="text-xl font-black">{s.title}</h2>
            <div className="mt-3 space-y-3">
              {s.body.map((para) => <p key={para} className="text-sm leading-9 text-[#BCA5A9]">{para}</p>)}
            </div>
          </section>
        ))}

        <div className="mt-12 flex flex-wrap gap-3 border-t border-white/[.08] pt-8">
          <a href={ISSUES} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-5 py-3 text-sm font-extrabold text-white">
            <Icon name="code" /> {p.contact}
          </a>
          <a href={BARFI_PRIVACY} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-5 py-3 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
            <Icon name="arrow-up-right" /> {p.barfiPrivacy}
          </a>
        </div>
      </article>
      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

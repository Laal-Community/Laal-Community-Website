import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { IdeasPoll } from "@/components/ideas/ideas-poll";
import { IdeaForm } from "@/components/ideas/idea-form";
import { Icon } from "@/components/icon";
import { getRankedIdeas, getVoteOf } from "@/lib/ideas";
import { getDictionary } from "@/dictionaries";
import { languagesFor } from "@/lib/site";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/ideas">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.ideasTitle,
    description: t.meta.ideasDescription,
    alternates: { canonical: localePath(lang, "/ideas"), languages: languagesFor("/ideas") },
    openGraph: { title: `${t.meta.ideasTitle} | Laal Community`, description: t.meta.ideasDescription, url: localePath(lang, "/ideas") },
  };
}

async function Poll() {
  const deviceId = (await cookies()).get("dc_device")?.value;
  const [ideas, votedId] = await Promise.all([getRankedIdeas(), getVoteOf(deviceId)]);
  return <IdeasPoll ideas={ideas} votedId={votedId} />;
}

function PollSkeleton() {
  return (
    <div className="space-y-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-28 animate-pulse rounded-2xl border border-white/[.06] bg-[#160B0D]" />
      ))}
    </div>
  );
}

export default async function IdeasPage({ params }: PageProps<"/[lang]/ideas">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { dir, htmlLang } = localeMeta[lang];
  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <SiteHeader />

      <section className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[520px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-40 -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/15 blur-[130px] dc-pulse" />

        <div className="dc-enter grid gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {t.ideas.badge}
            </div>
            <h1 className="text-[2.3rem] font-black leading-[1.55] tracking-tight sm:text-5xl">
              {t.ideas.titleA}
              <span className="dc-gradient-text block">{t.ideas.titleB}</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-9 text-[#BCA5A9]">{t.ideas.text}</p>
            <a href="#new-idea" className="dc-button mt-8 inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:border-[#fb6e8b]/50 hover:bg-white/[.08]">
              {t.ideas.newIdea} <Icon name="arrow-down" />
            </a>
          </div>

          <div>
            <p className="mb-4 text-[10px] font-extrabold tracking-[.24em] text-[#FB515F]" dir="ltr">LIVE RANKING</p>
            <Suspense fallback={<PollSkeleton />}>
              <Poll />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="new-idea" className="relative border-t border-white/[.06] bg-[#14090b] py-24 sm:py-28">
        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-24 lg:px-10">
          <SectionHeading eyebrow="SHARE AN IDEA" title={t.ideas.shareTitle} description={t.ideas.shareText} />
          <div className="rounded-2xl border border-white/10 bg-[#110709]/60 p-6 backdrop-blur-xl sm:p-8">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-white/[.03]" />}>
              <IdeaForm />
            </Suspense>
          </div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

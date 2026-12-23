import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { BarfiStage } from "@/components/barfi-stage";
import { BarfiGallery } from "@/components/barfi-gallery";
import { Icon } from "@/components/icon";
import { Count } from "@/components/count";
import { getDictionary } from "@/dictionaries";
import { languagesFor, barfiJsonLd, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { hasLocale, localeMeta, localePath } from "@/lib/i18n";

const STORE = "https://myappkhana.com/en/app/barfi";
const WEB = "https://barfiaf.vercel.app/?source=laal";
/** Screens from inside the app (public/barfi/app), in the order the gallery shows them. */
const SHOTS = ["english-path", "english-lesson", "code-path", "code-lesson", "english-quiz", "pronunciation", "practice", "friends", "certificate", "league"] as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/barfi">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    title: t.meta.barfiTitle,
    description: t.meta.barfiDescription,
    alternates: { canonical: localePath(lang, "/barfi"), languages: languagesFor("/barfi") },
    keywords: lang === "en" ? ["Barfi", "learn programming", "learn English", "Pashto", "Persian", "Dari", "Afghanistan", "educational app", "snow leopard"] : ["برفی", "برفي", "یادگیری برنامه‌نویسی", "یادگیری انگلیسی", "اپ آموزشی", "فارسی", "پشتو", "افغانستان", "پلنگ برفی"],
    openGraph: { title: `${t.meta.barfiTitle} | Laal Community`, description: t.meta.barfiDescription, url: localePath(lang, "/barfi"), images: [{ url: "/barfi-wave.webp", width: 420, height: 374, alt: t.barfi.alt }] },
    twitter: { card: "summary", title: t.meta.barfiTitle, description: t.meta.barfiDescription, images: ["/barfi-wave.webp"] },
  };
}

export default async function BarfiPage({ params }: PageProps<"/[lang]/barfi">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = t.barfiPage;
  const b = t.barfi;
  const { dir, htmlLang } = localeMeta[lang];

  const ctas = (
    <div className="flex flex-wrap items-center gap-3">
      <a href={STORE} target="_blank" rel="noreferrer" className="dc-button dc-shine relative inline-flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_40px_-10px_rgba(228,14,39,.7)]">
        <Icon name="arrow-down" /> {b.store}
      </a>
      <a href={WEB} target="_blank" rel="noreferrer" className="dc-button inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] hover:bg-white/[.08]">
        <Icon name="arrow-up-right" /> {b.pwa}
      </a>
    </div>
  );

  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <JsonLd data={barfiJsonLd(SITE_URL + localePath(lang, "/barfi"), t.meta.barfiDescription, htmlLang)} />
      <SiteHeader />

      {/* Hero with the 3D character */}
      <section className="dc-noise relative isolate mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:px-10">
        <div className="dc-grid absolute inset-x-0 top-0 -z-10 h-[520px]" />
        <div className="absolute -right-48 top-10 -z-10 h-[420px] w-[420px] rounded-full bg-[#C8102E]/15 blur-[130px] dc-pulse" />
        <div className="absolute -left-40 top-40 -z-10 h-[360px] w-[360px] rounded-full bg-[#7D0A24]/15 blur-[130px] dc-pulse" />

        <div className="dc-enter grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
          <div className="order-2 lg:order-1">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {p.badge}
            </div>
            <h1 className="text-6xl font-black leading-[1.35] tracking-tight sm:text-7xl"><span className="dc-gradient-text">{p.title}</span></h1>
            <p className="mt-5 max-w-xl text-xl font-black leading-[1.8] text-[#F5E8EA] sm:text-2xl">{p.lead}</p>
            <p className="mt-4 max-w-xl text-sm leading-9 text-[#BCA5A9]">{p.text}</p>
            <dl className="mt-8 grid max-w-md grid-cols-3 gap-3">
              {p.stats.map((s) => (
                <div key={s.label} className="rounded-2xl border border-white/[.08] bg-[#160B0D] px-4 py-4">
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="text-2xl font-black text-white"><Count value={s.value} /></dd>
                  <dd className="mt-1 text-[11px] text-[#AA9297]">{s.label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">{ctas}</div>
            <p className="mt-4 max-w-xl text-xs leading-7 text-[#8F777C]">{b.storeNote}</p>
          </div>
          <div className="order-1 lg:order-2">
            <BarfiStage labels={{ moves: p.moves, tapHint: p.tapHint, loading: p.loading, alt: b.alt, play: p.play, load3d: p.load3d }} />
          </div>
        </div>
      </section>

      {/* Courses */}
      <section className="relative border-y border-white/[.06] bg-[#12080a] py-20 sm:py-28">
        <div className="dc-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.coursesEyebrow} title={p.coursesTitle} description={p.coursesText} />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {p.courses.map((c) => (
              <article key={c.name} className="dc-card relative flex flex-col overflow-hidden rounded-3xl border border-white/[.08] bg-[#160B0D] p-7 sm:p-8">
                <div className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-[#C8102E]/15 blur-[80px]" />
                <span className="text-5xl" aria-hidden="true">{c.emoji}</span>
                <h3 className="mt-5 text-2xl font-black">{c.name}</h3>
                <p className="mt-1 text-xs font-bold text-[#fc9cb1]">{c.size}</p>
                <p className="mt-4 flex-1 text-sm leading-8 text-[#BCA5A9]">{c.text}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {c.levels.map((l) => (
                    <li key={l} className="rounded-full border border-[#FF3B5C]/25 bg-[#FF3B5C]/[.07] px-3 py-1 text-[11px] font-extrabold text-[#ffc2cd]">{l}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Friends */}
      <section className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <SectionHeading eyebrow={p.friendsEyebrow} title={p.friendsTitle} description={p.friendsText} />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {p.friends.map((f, i) => (
            <article key={f.id} className={`dc-card group overflow-hidden rounded-2xl border border-white/[.08] bg-[#160B0D] text-center ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
              <div className="relative bg-gradient-to-b from-[#FF3B5C]/12 via-[#FF3B5C]/[.04] to-transparent px-3 pt-6">
                <div className="pointer-events-none absolute inset-x-6 bottom-2 h-6 rounded-[50%] bg-black/50 blur-md" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/barfi/friends/${f.id}.webp`} alt={f.name} loading="lazy" decoding="async"
                  width={f.id === "barfi" ? 520 : 310} height={f.id === "barfi" ? 774 : 1000}
                  className="relative mx-auto h-56 w-auto object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,.45)] transition duration-500 group-hover:-translate-y-1.5 sm:h-64" />
              </div>
              <div className="p-4">
                <h3 className="text-base font-extrabold">{f.name}</h3>
                <p className="mt-1 text-[11px] text-[#AA9297]">{f.from}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative border-y border-white/[.06] bg-[#12080a] py-20 sm:py-28">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.featuresEyebrow} title={p.featuresTitle} />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.features.map((f) => (
              <article key={f.title} className="dc-card flex gap-4 rounded-2xl border border-white/[.08] bg-[#160B0D] p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#FF3B5C]/25 bg-gradient-to-br from-[#FF3B5C]/15 to-[#C8102E]/10 text-[#FB5562]">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold">{f.title}</h3>
                  <p className="mt-2 text-xs leading-7 text-[#AA9297]">{f.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Inside the app: 3D gallery of real screens */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C8102E]/10 blur-[140px]" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionHeading eyebrow={p.galleryEyebrow} title={p.galleryTitle} description={p.galleryText} />
        </div>
        <div className="mx-auto mt-10 max-w-6xl">
          <BarfiGallery shots={SHOTS.map((k) => ({ src: `/barfi/app/${k}.webp`, caption: p.shots[k] }))} labels={{ prev: p.prev, next: p.next }} />
        </div>
      </section>

      {/* CTA */}
      <section className="relative border-t border-white/[.06] bg-[#14090b] py-20 sm:py-24">
        <div className="relative mx-auto flex max-w-4xl flex-col items-center px-5 text-center sm:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/barfi-wave.webp" alt="" width={420} height={374} loading="lazy" className="h-32 w-auto" />
          <h2 className="mt-6 text-3xl font-black leading-[1.6] tracking-tight text-[#FED1DA] sm:text-4xl">{p.ctaTitle}</h2>
          <div className="mt-8 flex justify-center">{ctas}</div>
        </div>
      </section>

      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

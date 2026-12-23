import Link from "next/link";
import { Icon } from "@/components/icon";
import type { Dictionary } from "@/dictionaries/fa";
import { localePath, type Locale } from "@/lib/i18n";
import { storeApps } from "@/lib/store";

type Kind = "datasets" | "store" | "npm";

const NPM_PATH = "M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z";

/** A 3D object made of layered CSS, one per CTA kind. Rotates with the scroll where the browser supports scroll-driven animation. */
function Art({ kind }: { kind: Kind }) {
  if (kind === "datasets") {
    return (
      <div className="dc-cta-art dc-cta-discs" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <span key={i} style={{ ["--i" as string]: i }} />)}
      </div>
    );
  }
  if (kind === "store") {
    return (
      <div className="dc-cta-art dc-cta-fan" aria-hidden="true">
        {storeApps.slice(0, 5).map((a, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={a.key} src={a.icon} alt="" width={84} height={84} loading="lazy" style={{ ["--i" as string]: i - 2, ["--c" as string]: a.color }} />
        ))}
      </div>
    );
  }
  return (
    <div className="dc-cta-art dc-cta-npm" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ ["--i" as string]: i }}><path d={NPM_PATH} /></svg>
      ))}
    </div>
  );
}

const href: Record<Kind, string> = { datasets: "/datasets", store: "/store", npm: "/npm" };

/** A full-width call to action on the home page that sends the reader to one of the site's pages. */
export function HomeCta({ kind, t, lang, flip = false }: { kind: Kind; t: Dictionary; lang: Locale; flip?: boolean }) {
  const c = t.homeCtas[kind];
  return (
    <section className="relative px-5 py-10 sm:px-8 sm:py-14 lg:px-10" data-cta={kind}>
      <Link href={localePath(lang, href[kind])}
        className={`dc-cta-card group relative mx-auto grid max-w-7xl items-center gap-6 overflow-hidden rounded-[2rem] border border-white/[.08] bg-[#160B0D] p-7 sm:p-10 ${flip ? "md:grid-cols-[.8fr_1.2fr]" : "md:grid-cols-[1.2fr_.8fr]"}`}>
        <div className="dc-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="dc-hcta-glow pointer-events-none absolute -top-24 h-72 w-72 rounded-full bg-[#C8102E]/25 blur-[90px]" />
        <div className={`relative ${flip ? "md:order-2" : ""}`}>
          <p className="text-[10px] font-extrabold tracking-[.25em] text-[#FB515F]" dir="ltr">{c.eyebrow}</p>
          <h2 className="mt-3 text-2xl font-black leading-[1.6] tracking-tight sm:text-4xl">{c.title}</h2>
          <p className="mt-3 max-w-lg text-sm leading-8 text-[#AA9297]">{c.text}</p>
          <span className="dc-button dc-shine relative mt-6 inline-flex items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-3 text-sm font-extrabold text-white">
            {c.button} <Icon name="arrow-up-right" className="transition group-hover:-translate-y-0.5" />
          </span>
        </div>
        <div className="dc-cta-stage relative grid h-48 place-items-center sm:h-56">
          <Art kind={kind} />
        </div>
      </Link>
    </section>
  );
}

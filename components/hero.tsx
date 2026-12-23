import { Icon } from "@/components/icon";
import { HeroScene } from "@/components/hero-scene";
import type { Dictionary } from "@/dictionaries/fa";
import { localePath, type Locale } from "@/lib/i18n";

export function Hero({ t, lang }: { t: Dictionary; lang: Locale }) {
  const h = t.hero;
  return (
    <section id="hero" className="dc-hero dc-noise relative isolate mx-auto flex min-h-[calc(100svh-90px)] max-w-7xl items-center px-5 pb-28 pt-16 sm:px-8 lg:min-h-[820px] lg:px-10">
      <div className="dc-grid dc-grid-move absolute inset-x-0 top-0 -z-10 h-[760px]" />
      <div className="dc-spotlight pointer-events-none absolute inset-0 -z-10" />
      <div className="dc-aurora absolute -right-48 top-20 -z-10 h-[520px] w-[520px] rounded-full bg-[#C8102E]/20 blur-[130px]" />
      <div className="dc-aurora dc-aurora-2 absolute -left-40 top-44 -z-10 h-[430px] w-[430px] rounded-full bg-[#7D0A24]/20 blur-[130px]" />

      <div className="grid w-full items-center gap-10 lg:grid-cols-[1.08fr_.92fr] lg:gap-8">
        <div className="relative z-10">
          <div className="dc-rise mb-7 inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/20 bg-[#FF3B5C]/[.06] px-4 py-2 text-[11px] font-bold text-[#fb737d] backdrop-blur" style={{ animationDelay: ".1s" }}>
            <span className="dc-ping relative h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
            {h.badge}
          </div>
          <h1 className="max-w-3xl text-[2.65rem] font-black leading-[1.55] tracking-tight sm:text-5xl lg:text-[4.1rem]">
            <span className="dc-line-mask"><span className="dc-hline" style={{ animationDelay: ".25s" }}>{h.line1}</span></span>
            <span className="dc-line-mask"><span className="dc-hline" style={{ animationDelay: ".42s" }}><span className="dc-gradient-text dc-shimmer">{h.line2}</span></span></span>
          </h1>
          <p className="dc-rise mt-7 max-w-2xl text-sm leading-9 text-[#BCA5A9] sm:text-base sm:leading-10" style={{ animationDelay: ".65s" }}>
            {h.text}
          </p>
          <div className="dc-rise mt-9 flex flex-wrap gap-3" style={{ animationDelay: ".8s" }}>
            <a href="#about" data-magnetic className="dc-button dc-shine dc-cta-glow relative inline-flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-red-950/50">
              {h.ctaAbout} <Icon name="arrow-left" className="dc-flip h-4 w-4" />
            </a>
            <a href={localePath(lang, "/ideas")}
              className="dc-button inline-flex items-center gap-3 rounded-xl border border-[#fb6183]/35 bg-[#7D0A24]/10 px-6 py-3.5 text-sm font-bold text-[#F5E8EA] backdrop-blur hover:border-[#FF3B5C]/50 hover:bg-[#7D0A24]/20">
              {h.ctaIdeas} <Icon name="lightbulb" />
            </a>
          </div>
          <div className="dc-rise mt-12 flex flex-wrap gap-x-7 gap-y-3 text-[11px] font-medium text-[#8F777C]" style={{ animationDelay: ".95s" }}>
            <span className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-[#FF3B5C]" />{h.points[0]}</span>
            <span className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-[#fb6183]" />{h.points[1]}</span>
            <span className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-[#fa2c48]" />{h.points[2]}</span>
          </div>
        </div>

        <div className="dc-stage relative mx-auto flex min-h-[460px] w-full max-w-[520px] items-center justify-center sm:min-h-[520px]">
          <HeroScene />
          <div className="absolute h-[240px] w-[240px] rounded-full bg-[#C8102E]/25 blur-[90px] sm:h-[320px] sm:w-[320px]" />
          <div className="dc-tilt relative z-10 flex h-[250px] w-[250px] items-center justify-center sm:h-[310px] sm:w-[310px]">
            <div className="dc-float dc-pop h-full w-full">
              <img src="/laal-logo.webp" alt={h.logoAlt} className="h-full w-full object-contain drop-shadow-[0_0_48px_rgba(255,59,92,.45)]" />
            </div>
          </div>
          <div className="dc-chip dc-chip-a absolute right-0 top-0 sm:top-[12%] z-20 rounded-xl border border-white/10 bg-[#221114]/70 px-4 py-3 shadow-xl backdrop-blur-xl">
            <p className="text-[9px] tracking-[.18em] text-[#8F777C]" dir="ltr">LAAL COMMUNITY</p>
            <p className="mt-1 text-xs font-bold text-white">{h.chipA}</p>
          </div>
          <div className="dc-chip dc-chip-b absolute bottom-0 left-0 sm:bottom-[10%] z-20 rounded-xl border border-[#fb6183]/20 bg-[#221114]/75 px-4 py-3 shadow-xl backdrop-blur-xl">
            <p className="text-[9px] tracking-[.18em] text-[#cb7b8c]" dir="ltr">BUILT FOR COMMUNITY</p>
            <p className="mt-1 text-xs font-bold text-white">{h.chipB}</p>
          </div>
        </div>
      </div>
      <a href="#about" className="dc-rise absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 text-[9px] tracking-[.25em] text-[#80686d]" style={{ animationDelay: "1.3s" }} aria-label={h.next}>
        <span>SCROLL TO EXPLORE</span>
        <span className="dc-mouse"><span className="dc-mouse-dot" /></span>
      </a>
    </section>
  );
}

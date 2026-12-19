'use client'

import { useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { useI18n } from "@/components/i18n-provider";

const gems = Array.from({ length: 8 }, (_, i) => i);

export function BarfiShowcase() {
  const { t, href } = useI18n();
  const b = t.barfi;
  const stage = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = stage.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 18).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 22).toFixed(2)}deg`);
  }
  function onLeave() {
    stage.current?.style.setProperty("--rx", "0deg");
    stage.current?.style.setProperty("--ry", "0deg");
  }

  return (
    <section id="barfi" className="dc-noise relative isolate overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C8102E]/15 blur-[140px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1fr_1fr] lg:px-10">
        <div className="relative z-10">
          <p className="text-[10px] font-extrabold tracking-[.24em] text-[#FB515F]">04 / FLAGSHIP</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <h2 className="text-5xl font-black leading-[1.4] text-[#FED1DA] sm:text-6xl"><span className="dc-gradient-text">{b.name}</span></h2>
            <span className="lc-soon relative inline-flex items-center gap-2 rounded-full border border-[#FF3B5C]/40 bg-[#FF3B5C]/10 px-4 py-1.5 lc-soon-text text-xs font-extrabold text-[#ffd0d8]">
              <span className="dc-ping relative h-1.5 w-1.5 rounded-full bg-[#FF3B5C] shadow-[0_0_12px_#FF3B5C]" />
              {b.soon}
            </span>
          </div>
          <h3 className="mt-5 max-w-xl text-2xl font-black leading-[1.7] text-[#F5E8EA] sm:text-3xl">{b.title}</h3>
          <p className="mt-5 max-w-xl text-sm leading-8 text-[#BCA5A9] sm:text-base sm:leading-9">{b.text}</p>
          <ul className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
            {b.features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[.03] px-4 py-3 text-xs font-bold text-[#E5D6D9] backdrop-blur sm:text-sm">
                <span className="h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-[#FF3B5C] to-[#7D0A24] shadow-[0_0_10px_#FF3B5C]" />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href={href("/barfi")} data-magnetic
              className="dc-button inline-flex items-center gap-3 rounded-xl bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_10px_40px_-10px_rgba(228,14,39,.7)] hover:brightness-110">
              <Icon name="sparkle" /> {b.more}
            </Link>
            <a href="https://myappkhana.com/en/app/barfi" target="_blank" rel="noreferrer" data-magnetic
              className="dc-button inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] backdrop-blur hover:border-[#fb6e8b]/50 hover:bg-white/[.08]">
              <Icon name="arrow-down" /> {b.store}
            </a>
            <a href="https://barfiaf.vercel.app/?source=laal" target="_blank" rel="noreferrer" data-magnetic
              className="dc-button inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-6 py-3.5 text-sm font-bold text-[#F5E8EA] backdrop-blur hover:border-[#fb6e8b]/50 hover:bg-white/[.08]">
              <Icon name="arrow-up-right" /> {b.pwa}
            </a>
          </div>
          <p className="mt-4 max-w-xl text-xs leading-7 text-[#BCA5A9] sm:text-sm">
            {b.storeNote}
          </p>
        </div>

        <div ref={stage} data-no-reveal onPointerMove={onMove} onPointerLeave={onLeave} className="lc-barfi-stage relative mx-auto aspect-square w-full max-w-[520px]">
          <div className="lc-barfi-world absolute inset-0">
            <div className="lc-barfi-floor absolute left-1/2 top-[68%] h-[70%] w-[70%]" />
            <div className="lc-barfi-ring lc-barfi-ring-a absolute left-1/2 top-1/2 h-[86%] w-[86%]">
              {gems.map((i) => (
                <span key={i} className="lc-gem" style={{ ["--i" as string]: i } as React.CSSProperties} />
              ))}
            </div>
            <div className="lc-barfi-ring lc-barfi-ring-b absolute left-1/2 top-1/2 h-[64%] w-[64%]" />
            <div className="lc-barfi-card absolute left-1/2 top-1/2 h-[62%] w-[62%]">
              <Link href={href("/barfi")} aria-label={b.more} className="absolute inset-0 z-10 rounded-[38px]" />
              <div className="lc-barfi-glass absolute inset-0 rounded-[38px]" />
              <img src="/barfi-wave.webp" alt={b.alt} width={420} height={374} loading="lazy" className="lc-barfi-img absolute inset-[8%] h-[84%] w-[84%] object-contain" />
              <span className="lc-barfi-tag absolute -top-4 left-1/2 rounded-full bg-gradient-to-l from-[#C8102E] to-[#e40e27] px-4 py-1.5 text-[11px] font-extrabold text-white shadow-lg shadow-red-950/60">{b.soon}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

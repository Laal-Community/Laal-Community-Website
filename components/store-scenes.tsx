'use client'

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icon";
import type { StoreApp, AppCategory } from "@/lib/store";

export type StoreText = {
  search: string; all: string; get: string; web: string; code: string; offline: string; free: string; noResults: string;
  cats: Record<AppCategory, string>;
  apps: Record<string, { name: string; desc: string }>;
};

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => { const m = window.matchMedia(QUERY); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
const useReduced = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);

/**
 * A ring of app icons standing in 3D space. It turns on its own and turns faster with the scroll;
 * the pointer tilts it. Pure CSS 3D, so it works on weak phones too.
 */
export function StoreRing({ apps }: { apps: StoreApp[] }) {
  const ringRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useReduced();

  useEffect(() => {
    const ring = ringRef.current, stage = stageRef.current;
    if (!ring || !stage) return;
    let raf = 0, angle = 0, last = performance.now(), lastY = window.scrollY, boost = 0;
    const tilt = { x: -12, y: 0, tx: -12, ty: 0 };
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(stage);
    const onMove = (e: PointerEvent) => {
      tilt.tx = -12 + ((e.clientY / window.innerHeight) - 0.5) * -16;
      tilt.ty = ((e.clientX / window.innerWidth) - 0.5) * 20;
    };
    const onScroll = () => { boost += (window.scrollY - lastY) * 0.25; lastY = window.scrollY; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(64, now - last); last = now;
      if (!visible || document.hidden) return;
      boost *= 0.92;
      angle += (reduced ? 0 : dt * 0.012) + boost * 0.4;
      tilt.x += (tilt.tx - tilt.x) * 0.06; tilt.y += (tilt.ty - tilt.y) * 0.06;
      ring.style.transform = `rotateX(${tilt.x}deg) rotateY(${angle + tilt.y}deg)`;
      // Icons face the viewer: counter-rotate each one
      ring.style.setProperty("--counter", `${-(angle + tilt.y)}deg`);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("pointermove", onMove); window.removeEventListener("scroll", onScroll); };
  }, [reduced]);

  const step = 360 / apps.length;
  return (
    <div ref={stageRef} aria-hidden="true" className="dc-ring-stage relative mx-auto aspect-square w-full max-w-[520px]">
      <div className="dc-ring-floor absolute inset-x-[8%] bottom-[12%] h-[22%] rounded-[50%]" />
      <div ref={ringRef} className="dc-ring absolute inset-0">
        {apps.map((a, i) => (
          <div key={a.key} className="dc-ring-item" style={{ ["--a" as string]: `${i * step}deg`, ["--c" as string]: a.color }}>
            <div className="dc-ring-face">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.icon} alt="" width={96} height={96} loading="eager" />
            </div>
          </div>
        ))}
      </div>
      <div className="dc-ring-core absolute left-1/2 top-1/2 grid h-24 w-24 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-3xl sm:h-28 sm:w-28">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/laal-logo-sm.webp" alt="" className="h-14 w-auto sm:h-16" />
      </div>
    </div>
  );
}

/**
 * A custom 3D coverflow slider: drag or swipe it, use the arrows, the dots or the arrow keys.
 * The card in front faces the reader; the others turn away and sink back. It plays on its own
 * until the reader touches it, and pauses while off screen.
 */
export function StoreSlider({ apps, text, rtl, labels }: { apps: StoreApp[]; text: StoreText; rtl: boolean; labels: { prev: string; next: string; goTo: string } }) {
  const n = apps.length;
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0); // drag offset in cards, while the pointer is down
  const [dragging, setDragging] = useState(false);
  const [auto, setAuto] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; w: number; locked: boolean | null } | null>(null);
  const reduced = useReduced();
  const dirSign = rtl ? -1 : 1;

  const go = (i: number) => setIndex(((i % n) + n) % n);

  // Autoplay while visible and untouched
  useEffect(() => {
    if (!auto || reduced) return;
    const el = stageRef.current;
    let visible = false;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    if (el) io.observe(el);
    const id = window.setInterval(() => { if (visible && !document.hidden) setIndex((i) => (i + 1) % n); }, 3800);
    return () => { window.clearInterval(id); io.disconnect(); };
  }, [auto, reduced, n]);

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a,button")) return;
    const w = (stageRef.current?.querySelector<HTMLElement>(".dc-slide")?.offsetWidth ?? 280) * 0.7;
    start.current = { x: e.clientX, y: e.clientY, w, locked: null };
    setAuto(false);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (s.locked === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      s.locked = Math.abs(dx) > Math.abs(dy); // horizontal drags only; vertical keeps scrolling the page
      if (s.locked) { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setDragging(true); }
    }
    if (s.locked) setDrag((-dx / s.w) * dirSign);
  };
  const onUp = () => {
    if (start.current?.locked) {
      const moved = Math.round(drag);
      const step = moved !== 0 ? moved : Math.abs(drag) > 0.18 ? Math.sign(drag) : 0;
      go(index + step);
    }
    start.current = null;
    setDrag(0);
    setDragging(false);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight", back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd) { setAuto(false); go(index + 1); e.preventDefault(); }
    if (e.key === back) { setAuto(false); go(index - 1); e.preventDefault(); }
  };

  const pos = index + drag;
  return (
    <div className="dc-slider" data-dragging={dragging ? "1" : "0"}>
      <div ref={stageRef} className="dc-slider-stage" tabIndex={0} role="region" aria-roledescription="carousel" aria-label={text.apps[apps[index].key].name}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}>
        {apps.map((a, i) => {
          // shortest way round the loop
          let d = i - pos;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const ad = Math.min(3, Math.abs(d));
          const x = d * 62 * dirSign; // % of card width
          const ry = Math.max(-60, Math.min(60, -d * 42)) * dirSign;
          const x2 = text.apps[a.key];
          const front = ad < 0.5;
          return (
            <article key={a.key} className="dc-slide" aria-hidden={!front} data-front={front ? "1" : "0"}
              style={{ ["--c" as string]: a.color, transform: `translate(-50%, -50%) translateX(${x}%) translateZ(${-ad * 150}px) rotateY(${ry}deg) scale(${1 - ad * 0.06})`, zIndex: 100 - Math.round(ad * 10), opacity: Math.max(0, 1 - ad * 0.3) }}
              onClick={() => { if (!front && !dragging) { setAuto(false); go(i); } }}>
              <div className="dc-shelf-shine" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.icon} alt="" width={112} height={112} draggable={false} loading="lazy" className="dc-shelf-icon" />
              <p className="mt-5 text-[10px] font-bold tracking-[.2em] text-white/60" dir="ltr">{a.en.toUpperCase()}</p>
              <h3 className="mt-1 text-2xl font-black text-white">{x2.name}</h3>
              <p className="mt-2 text-xs leading-6 text-white/75">{x2.desc}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold text-white">{text.cats[a.category]}</span>
                <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold text-white">{text.free}</span>
                {a.offline && <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold text-white">{text.offline}</span>}
              </div>
              <a href={a.site} target="_blank" rel="noreferrer" tabIndex={front ? 0 : -1} className="dc-button mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-extrabold text-[#1d0c0f]">
                {text.get} <Icon name="arrow-up-right" className="h-3.5 w-3.5" />
              </a>
            </article>
          );
        })}
      </div>

      <div className="dc-slider-controls">
        <button type="button" aria-label={labels.prev} onClick={() => { setAuto(false); go(index - 1); }} className="dc-slider-arrow">
          <Icon name="arrow-left" className={`h-4 w-4 ${rtl ? "rotate-180" : ""}`} />
        </button>
        <div className="flex items-center gap-2">
          {apps.map((a, i) => (
            <button key={a.key} type="button" aria-label={`${labels.goTo} ${text.apps[a.key].name}`} aria-current={i === index}
              onClick={() => { setAuto(false); go(i); }} className="dc-slider-dot" data-on={i === index ? "1" : "0"} style={{ ["--c" as string]: a.color }}>
              {i === index && auto && !reduced && <span key={index} className="dc-slider-dot-fill" />}
            </button>
          ))}
        </div>
        <button type="button" aria-label={labels.next} onClick={() => { setAuto(false); go(index + 1); }} className="dc-slider-arrow">
          <Icon name="arrow-left" className={`h-4 w-4 ${rtl ? "" : "rotate-180"}`} />
        </button>
      </div>
    </div>
  );
}

/** Every app as a store tile, filtered by category chips and a search box. */
export function StoreGrid({ apps, text }: { apps: StoreApp[]; text: StoreText }) {
  const [cat, setCat] = useState<AppCategory | "all">("all");
  const [q, setQ] = useState("");
  const cats = useMemo(() => ["all", ...Array.from(new Set(apps.map((a) => a.category)))] as (AppCategory | "all")[], [apps]);
  const norm = (s: string) => s.toLowerCase().replace(/[\u200c\s]+/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک");
  const shown = apps.filter((a) => (cat === "all" || a.category === cat) && (!q || norm(`${text.apps[a.key].name} ${a.en} ${text.apps[a.key].desc}`).includes(norm(q))));

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between" data-no-reveal>
        <div className="flex flex-wrap gap-2" role="tablist">
          {cats.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)}
              className={`dc-chip-btn rounded-full border px-4 py-2 text-xs font-bold transition ${cat === c ? "border-transparent bg-gradient-to-l from-[#C8102E] to-[#7D0A24] text-white shadow-lg shadow-red-950/40" : "border-white/10 bg-white/[.04] text-[#BCA5A9] hover:text-white"}`}>
              {c === "all" ? text.all : text.cats[c]}
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">{text.search}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={text.search}
            className="w-full rounded-xl border border-white/10 bg-[#160B0D] px-4 py-2.5 text-sm text-[#FED1DA] outline-none placeholder:text-[#786065] focus:border-[#FF3B5C]/50" />
        </label>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-no-reveal>
        {shown.map((a, i) => {
          const x = text.apps[a.key];
          return (
            <article key={a.key} className="dc-card dc-pop-in dc-app-tile group flex flex-col rounded-3xl border border-white/[.08] bg-[#160B0D] p-5" style={{ animationDelay: `${i * 60}ms`, ["--c" as string]: a.color }}>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  <div className="absolute inset-0 rounded-[22px] opacity-50 blur-xl transition group-hover:opacity-100" style={{ background: a.color }} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={a.icon} alt="" width={72} height={72} loading="lazy" className="relative h-[72px] w-[72px] rounded-[20px] border border-white/10 object-cover shadow-xl transition duration-500 group-hover:-rotate-6 group-hover:scale-105" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-lg font-extrabold">{x.name}</h3>
                  <p className="text-[11px] text-[#8F777C]">{text.cats[a.category]} · {text.free}</p>
                </div>
                <a href={a.site} target="_blank" rel="noreferrer" className="dc-button shrink-0 rounded-full bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-5 py-2 text-xs font-extrabold text-white shadow-lg shadow-red-950/40">{text.get}</a>
              </div>
              <p className="mt-4 flex-1 text-xs leading-7 text-[#AA9297]">{x.desc}</p>
              <div className="mt-4 flex items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {a.offline && <span className="rounded-md bg-white/[.06] px-2 py-0.5 text-[10px] text-[#c9b5b9]">{text.offline}</span>}
                  <span className="rounded-md bg-[#FF3B5C]/10 px-2 py-0.5 text-[10px] font-bold text-[#fb737d]" dir="ltr">{a.web ? "Android · Web" : "PWA"}</span>
                </div>
                <div className="flex gap-1.5">
                  {a.web && <a href={a.web} target="_blank" rel="noreferrer" className="rounded-lg border border-white/10 px-2.5 py-1 text-[10px] font-bold text-[#e0cfd2] hover:bg-white/[.06]">{text.web}</a>}
                  <a href={a.repo} target="_blank" rel="noreferrer" aria-label={`${text.code}: ${x.name}`} className="grid place-items-center rounded-lg border border-white/10 px-2.5 py-1 text-[#e0cfd2] hover:bg-white/[.06]"><Icon name="code" className="h-3.5 w-3.5" /></a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {shown.length === 0 && <p className="mt-10 text-center text-sm text-[#8F777C]">{text.noResults}</p>}
    </div>
  );
}

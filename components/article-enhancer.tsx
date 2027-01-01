'use client'

import { useEffect } from "react";

/**
 * Reading and scroll behaviour for an article page, wired to classes and data attributes in the server HTML:
 * - .lc-read-bar: reading progress of [data-article-body] (not the whole page); .lc-read-ring shows it in a circle
 * - [data-article-body] > * and [data-reveal]: fade and rise into view once
 * - .lc-tilt: cards that lean toward a fine pointer
 * - .lc-layers: the stack of layers opens up while it crosses the screen and lights the matching legend item
 * Without JavaScript, or with reduced motion, everything is simply shown.
 */
export function ArticleEnhancer() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    const body = document.querySelector<HTMLElement>("[data-article-body]");
    const bars = Array.from(document.querySelectorAll<HTMLElement>(".lc-read-bar"));
    const rings = Array.from(document.querySelectorAll<HTMLElement>(".lc-read-ring"));
    const layers = Array.from(document.querySelectorAll<HTMLElement>(".lc-layers"));

    // Reveal
    let io: IntersectionObserver | null = null;
    if (!reduced && "IntersectionObserver" in window) {
      root.classList.add("lc-article-js");
      const targets = [
        ...(body ? Array.from(body.children) : []),
        ...Array.from(document.querySelectorAll("[data-reveal]")),
      ] as HTMLElement[];
      io = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-in"); io?.unobserve(en.target); }
        }),
        { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
      );
      targets.forEach((el) => { el.classList.add("lc-rv"); io!.observe(el); });
    }

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      if (body) {
        const r = body.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.35 - r.top) / Math.max(1, r.height - vh * 0.5)));
        bars.forEach((b) => (b.style.transform = `scaleX(${p})`));
        rings.forEach((ring) => {
          ring.style.setProperty("--rp", p.toFixed(4));
          ring.dataset.on = p > 0.02 ? "1" : "0";
        });
      }
      for (const l of layers) {
        const r = l.getBoundingClientRect();
        const p = reduced ? 1 : Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
        l.style.setProperty("--lp", p.toFixed(3));
        const items = Array.from(l.querySelectorAll<HTMLElement>("[data-layer]"));
        // Built from the ground up: the last item (the bottom layer) lights first
        const lit = Math.min(items.length, Math.floor(p * items.length * 1.25));
        items.forEach((it, i) => (it.dataset.on = items.length - i <= lit ? "1" : "0"));
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    // Tilt cards and their spotlight
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest<HTMLElement>(".lc-tilt");
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--cx", `${x * 100}%`);
      card.style.setProperty("--cy", `${y * 100}%`);
      if (!reduced) {
        card.style.setProperty("--tx", `${(0.5 - y) * 10}deg`);
        card.style.setProperty("--ty", `${(x - 0.5) * 12}deg`);
      }
    };
    const onLeave = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest?.<HTMLElement>(".lc-tilt");
      if (card && !card.contains(e.relatedTarget as Node)) { card.style.setProperty("--tx", "0deg"); card.style.setProperty("--ty", "0deg"); }
    };
    if (fine) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onLeave, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      io?.disconnect();
      root.classList.remove("lc-article-js");
    };
  }, []);

  return null;
}

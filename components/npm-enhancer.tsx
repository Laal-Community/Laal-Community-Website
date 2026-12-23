'use client'

import { useEffect } from "react";

/**
 * Scroll and click behaviour for the /npm page, wired to data attributes in the server HTML:
 * - [data-copy]: copies its value and shows its data-copied label for a moment
 * - .dc-npm-card[data-accent]: tilts in 3D with its place in the viewport, and tells the 3D scene its colour
 * - .dc-npm-pin: a pinned terminal that types the install command and prints its output as you scroll
 * - [data-marquee]: a giant line of text that slides sideways with the scroll
 * Without JavaScript everything is already shown in full.
 */
export function NpmEnhancer() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    root.classList.add("dc-npm-js");

    // Copy buttons
    const onClick = async (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-copy]");
      if (!btn) return;
      const value = btn.dataset.copy ?? "";
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } catch {}
        ta.remove();
      }
      const label = btn.querySelector<HTMLElement>("[data-copy-label]");
      if (label) {
        const prev = label.dataset.idle ?? label.textContent ?? "";
        label.dataset.idle = prev;
        label.textContent = btn.dataset.copied ?? "✓";
        btn.dataset.done = "1";
        window.setTimeout(() => { label.textContent = prev; delete btn.dataset.done; }, 1600);
      }
    };
    document.addEventListener("click", onClick);

    const cards = Array.from(document.querySelectorAll<HTMLElement>(".dc-npm-card"));
    const pin = document.querySelector<HTMLElement>(".dc-npm-pin");
    const typer = pin?.querySelector<HTMLElement>("[data-type]");
    const full = typer?.dataset.type ?? "";
    const lines = pin ? Array.from(pin.querySelectorAll<HTMLElement>("[data-line]")) : [];
    const steps = pin ? Array.from(pin.querySelectorAll<HTMLElement>("[data-step]")) : [];
    const bar = pin?.querySelector<HTMLElement>(".dc-npm-pin-bar");
    const marquees = Array.from(document.querySelectorAll<HTMLElement>("[data-marquee]"));

    let lastAccent = "";
    const sendAccent = (c: string) => {
      if (c === lastAccent) return;
      lastAccent = c;
      window.dispatchEvent(new CustomEvent("laal:npm-accent", { detail: c }));
    };

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;

      // Cards: tilt with position; the card nearest the middle owns the accent
      let best: HTMLElement | null = null, bestD = Infinity;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        const n = Math.max(-1, Math.min(1, (mid - vh / 2) / (vh / 2)));
        if (!reduced) { c.style.setProperty("--np", n.toFixed(3)); c.style.setProperty("--npa", Math.abs(n).toFixed(3)); }
        const d = Math.abs(mid - vh / 2);
        if (d < bestD && r.bottom > 0 && r.top < vh) { bestD = d; best = c; }
      }
      cards.forEach((c) => (c.dataset.active = c === best ? "1" : "0"));
      if (best?.dataset.accent) sendAccent(best.dataset.accent);
      else if (!best) sendAccent("#FF3B5C");

      // Pinned terminal
      if (pin && typer) {
        const r = pin.getBoundingClientRect();
        const span = r.height - vh;
        const p = reduced ? 1 : Math.max(0, Math.min(1, span > 0 ? -r.top / span : 1));
        const typed = Math.min(1, p / 0.45);
        typer.textContent = full.slice(0, Math.round(full.length * typed));
        pin.dataset.typing = typed < 1 ? "1" : "0";
        lines.forEach((l, i) => { l.dataset.on = p > 0.48 + i * 0.07 ? "1" : "0"; });
        const stepIdx = p < 0.45 ? 0 : p < 0.78 ? 1 : 2;
        steps.forEach((s, i) => { s.dataset.on = i <= stepIdx ? "1" : "0"; s.dataset.current = i === stepIdx ? "1" : "0"; });
        if (bar) bar.style.transform = `scaleX(${p})`;
      }

      // Marquee
      if (!reduced) {
        for (const m of marquees) {
          const r = m.getBoundingClientRect();
          const n = (r.top + r.height / 2 - vh / 2) / vh;
          const dirSign = m.dataset.marquee === "rev" ? -1 : 1;
          m.style.transform = `translate3d(${n * 30 * dirSign}%,0,0)`;
        }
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

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.classList.remove("dc-npm-js");
    };
  }, []);

  return null;
}

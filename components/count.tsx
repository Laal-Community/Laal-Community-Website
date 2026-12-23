'use client'

import { useEffect, useRef, useState } from "react";

const FA = "۰۱۲۳۴۵۶۷۸۹";
const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)));

/**
 * A number that counts up from zero the first time it scrolls into view.
 * Keeps what surrounds it ("+", "٪", "%"), its digits (Persian or Latin) and its thousands separator.
 * Renders the final value on the server, so search engines and no-JS readers see the real number.
 */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const m = value.match(/[0-9۰-۹][0-9۰-۹٬,]*/);
    const el = ref.current;
    if (!m || !el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const raw = m[0];
    const target = Number(toLatin(raw).replace(/[٬,]/g, ""));
    if (!Number.isFinite(target) || target === 0) return;
    const persian = /[۰-۹]/.test(raw);
    const sep = raw.includes("٬") ? "٬" : raw.includes(",") ? "," : "";
    const before = value.slice(0, m.index), after = value.slice((m.index ?? 0) + raw.length);
    const fmt = (n: number) => {
      let s = String(n);
      if (sep) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      if (persian) s = s.replace(/\d/g, (d) => FA[Number(d)]);
      return before + s + after;
    };
    el.style.display = "inline-block";
    el.style.minWidth = `${el.offsetWidth}px`; // no layout jump while the digits grow
    let raf = 0;
    const run = () => {
      const dur = 1400 + Math.min(800, Math.log10(target + 1) * 250);
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        setShown(p < 1 ? fmt(Math.round(target * (1 - Math.pow(1 - p, 4)))) : value);
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(() => setShown(fmt(0)));
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { io.disconnect(); cancelAnimationFrame(raf); run(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);

  return <span ref={ref}>{shown}</span>;
}

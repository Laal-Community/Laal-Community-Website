'use client'

// Screens from inside the Barfi app as a 3D carousel: phones stand on a curved stage, the middle one faces you and
// the rest turn away into depth. It turns by itself, follows a swipe or drag, and a tap brings a screen to the front.
// Only CSS 3D transforms (no WebGL), at most seven phones drawn at once, lazy images sized to a phone; motion stops
// while off screen and for people who prefer reduced motion (then it is a plain swipeable row).
import { useCallback, useEffect, useRef, useState } from "react";

export type Shot = { src: string; caption: string };

const AUTO_MS = 3400;

export function BarfiGallery({ shots, labels }: { shots: Shot[]; labels: { prev: string; next: string } }) {
  const n = shots.length;
  const [pos, setPos] = useState(0); // fractional while dragging
  const [drag, setDrag] = useState(false);
  const [still, setStill] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const paused = useRef(0);
  const start = useRef<{ x: number; pos: number; moved: boolean } | null>(null);

  const go = useCallback((to: number) => { paused.current = Date.now(); setPos(Math.round(to)); }, []);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(m.matches);
    on(); m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (still) return;
    const id = setInterval(() => {
      if (!visible.current || start.current || document.hidden || Date.now() - paused.current < AUTO_MS * 1.6) return;
      setPos((p) => Math.round(p) + 1);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [still]);

  const width = () => box.current?.clientWidth ?? 360;
  const onDown = (e: React.PointerEvent) => {
    start.current = { x: e.clientX, pos, moved: false };
    setDrag(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 6 && !s.moved) { s.moved = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    if (s.moved) setPos(s.pos - dx / Math.min(260, width() * 0.55));
  };
  const onUp = () => {
    const s = start.current;
    start.current = null;
    setDrag(false);
    if (s?.moved) go(pos);
  };

  const active = ((Math.round(pos) % n) + n) % n;

  if (still) {
    return (
      <div className="lc-gallery-still" dir="ltr">
        {shots.map((s) => (
          <figure key={s.src} className="lc-phone lc-phone-still">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} alt={s.caption} width={540} height={1169} loading="lazy" decoding="async" />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div className="lc-gallery" dir="ltr">
      <div ref={box} className={`lc-gallery-stage ${drag ? "is-drag" : ""}`}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        role="region" aria-roledescription="carousel" aria-label={shots[active]?.caption}>
        <div className="lc-gallery-floor" aria-hidden="true" />
        {shots.map((s, i) => {
          // Offset from the front, wrapped so the ring has no end.
          let d = i - pos;
          d = ((d % n) + n + n / 2) % n - n / 2;
          const a = Math.abs(d);
          if (a > 3.2) return null;
          const style = {
            "--d": d.toFixed(3),
            "--a": a.toFixed(3),
            zIndex: 100 - Math.round(a * 10),
          } as React.CSSProperties;
          return (
            <figure key={s.src} className={`lc-phone ${a < 0.5 ? "is-front" : ""}`} style={style}
              onClick={() => { if (!start.current?.moved && a >= 0.5) go(pos + d); }} aria-hidden={a >= 0.5}>
              <div className="lc-phone-body">
                <span className="lc-phone-notch" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.caption} width={540} height={1169} draggable={false}
                  loading={a < 1.5 ? "eager" : "lazy"} decoding="async" />
                <span className="lc-phone-glare" />
              </div>
            </figure>
          );
        })}
      </div>
      <p className="lc-gallery-caption" aria-live="polite" dir="auto">{shots[active]?.caption}</p>
      <div className="lc-gallery-nav">
        <button type="button" onClick={() => go(pos - 1)} aria-label={labels.prev}>‹</button>
        <div className="lc-gallery-dots">
          {shots.map((s, i) => (
            <button key={s.src} type="button" aria-label={s.caption} aria-current={i === active}
              className={i === active ? "on" : ""} onClick={() => { let d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n; go(pos + d); }} />
          ))}
        </div>
        <button type="button" onClick={() => go(pos + 1)} aria-label={labels.next}>›</button>
      </div>
    </div>
  );
}

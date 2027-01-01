'use client'

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { useI18n } from "@/components/i18n-provider";
import { LanguageSegments, LanguageSwitcher } from "@/components/language-switcher";
import { localeMeta } from "@/lib/i18n";

export function SiteHeader() {
  const { t, href, lang } = useI18n();
  const n = t.nav;
  const navItems = [
    { label: n.home, en: "HOME", href: href("/") },
    { label: n.barfi, en: "BARFI", href: href("/barfi") },
    { label: n.datasets, en: "DATASETS", href: href("/datasets") },
    { label: n.npm, en: "NPM", href: href("/npm") },
    { label: n.ideas, en: "IDEAS", href: href("/ideas") },
    { label: n.articles, en: "ARTICLES", href: href("/articles") },
    { label: n.about, en: "ABOUT", href: href("/about") },
    { label: n.store, en: "STORE", href: href("/store") },
  ];
  const [open, setOpenState] = useState(false);
  const openedAt = useRef(0);
  const pathname = usePathname();
  const setOpen = (v: boolean | ((p: boolean) => boolean)) =>
    setOpenState((prev) => {
      const next = typeof v === "function" ? v(prev) : v;
      if (next && !prev) openedAt.current = performance.now();
      return next;
    });
  // Ignore a stray close that lands right after opening (e.g. a ghost tap on the backdrop).
  const closeFromBackdrop = () => { if (performance.now() - openedAt.current > 400) setOpenState(false); };

  // Close the menu whenever the route changes.
  useEffect(() => { setOpenState(false); }, [pathname]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.documentElement.style.overflow = ""; };
  }, [open]);

  return (
    <>
      <header data-scrolled={scrolled ? "1" : "0"} className="dc-header sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
        <div className="dc-header-bar mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/[.09] bg-[#160b0d]/75 px-3 py-2.5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:px-5 sm:py-3">
          <Link href={href("/")} className="flex items-center gap-2.5 sm:gap-3" aria-label={n.homeAria} onClick={() => setOpen(false)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/laal-logo.webp" alt="Laal Community" className="dc-header-logo h-10 w-auto object-contain sm:h-11" />
            <span className="text-sm font-extrabold tracking-tight sm:text-base" dir="ltr">Laal Community</span>
          </Link>

          <nav aria-label={n.mainNav} className="hidden items-center gap-1 rounded-xl border border-white/[.06] bg-white/[.03] p-1 lg:flex">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="dc-navlink rounded-lg px-3 py-2 text-xs xl:px-4 font-semibold text-[#BCA5A9] transition hover:text-white">{item.label}</Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <ThemeToggle />
            <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer"
              className="dc-button dc-shine relative hidden items-center gap-2 overflow-hidden rounded-xl border border-[#fa2d49]/40 bg-[#C8102E]/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-[#C8102E]/20 sm:inline-flex">
              <span>{n.github}</span><Icon name="arrow-up-right" />
            </a>
            <button type="button" aria-label={open ? n.closeMenu : n.openMenu} aria-expanded={open} aria-controls="dc-mobile-menu"
              onClick={() => setOpen((v) => !v)} data-open={open ? "1" : "0"}
              className="dc-burger relative grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[.04] lg:hidden">
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      <div id="dc-mobile-menu" data-open={open ? "1" : "0"} aria-hidden={!open} className="dc-menu fixed inset-0 z-40 lg:hidden" dir={localeMeta[lang].dir}>
        <div className="dc-menu-bg absolute inset-0 bg-[#090506]" onClick={closeFromBackdrop} />
        <div className="dc-menu-orb absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-[#7D0A24]/20 blur-[80px]" />
        <div className="dc-menu-orb absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#C8102E]/20 blur-[80px]" />
        <nav aria-label={n.mobileNav} className="relative flex h-full flex-col overflow-y-auto px-6 pb-10 pt-28">
          <ul className="space-y-0">
            {navItems.map((item, i) => (
              <li key={item.href} className="dc-menu-item" style={{ transitionDelay: open ? `${120 + i * 70}ms` : "0ms" }}>
                <Link href={item.href} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}
                  className="group flex items-baseline justify-between border-b border-white/[.08] py-4">
                  <span className="flex items-baseline gap-4">
                    <span className="font-mono text-[11px] text-[#FB5562]">0{i + 1}</span>
                    <span className="text-3xl font-black text-white transition group-active:translate-x-[-6px]">{item.label}</span>
                  </span>
                  <span className="text-[10px] font-bold tracking-[.25em] text-[#786065]" dir="ltr">{item.en}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="dc-menu-item mt-8" style={{ transitionDelay: open ? "400ms" : "0ms" }}>
            <LanguageSegments tabIndex={open ? 0 : -1} />
          </div>
          <div className="dc-menu-item mt-auto pt-8" style={{ transitionDelay: open ? "460ms" : "0ms" }}>
            <a href="https://github.com/Laal-Community" target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}
              className="dc-button dc-shine dc-cta-glow relative flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-6 py-4 text-sm font-extrabold text-white">
              {n.join} <Icon name="arrow-up-right" />
            </a>
            <p className="mt-5 text-center text-[11px] text-[#786065]">{n.tagline}</p>
          </div>
        </nav>
      </div>
    </>
  );
}

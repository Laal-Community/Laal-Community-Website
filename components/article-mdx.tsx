import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { Count } from "@/components/count";
import { Icon, type IconName } from "@/components/icon";
import { ArticleShare } from "@/components/article-share";
import type { Dictionary } from "@/dictionaries";
import { datasets } from "@/lib/datasets";
import { storeApps, BARFI } from "@/lib/store";
import { packages, NPM_ORG_URL } from "@/lib/packages";
import { GITHUB_URL } from "@/lib/site";
import { locales, localePath, type Locale } from "@/lib/i18n";

// The building blocks an article's MDX can use. Plain markdown (## headings, paragraphs, lists, links, > quotes)
// gets the article's typography; the components below add the animated and 3D pieces. Showcases read the
// site's real data (lib/datasets, lib/store, lib/packages) and the dictionary, so numbers never drift from the site.

type Kids = { children?: ReactNode };
const num = (n: number, lang: Locale) => new Intl.NumberFormat(lang === "en" ? "en" : "fa-AF").format(n);
const ext = { target: "_blank", rel: "noreferrer" } as const;

export function articleComponents(lang: Locale, t: Dictionary, title: string): MDXComponents {
  const a = t.articlesPage;
  const link = (href: string) => (href.startsWith("/") ? localePath(lang, href) : href);

  const Anchor = ({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) =>
    href.startsWith("/") || href.startsWith("#")
      ? <Link href={link(href)} className="lc-link" {...rest}>{children}</Link>
      : <a href={href} {...ext} className="lc-link" {...rest}>{children}</a>;

  /** Big opening paragraph. */
  const Lead = ({ children }: Kids) => <div className="lc-lead">{children}</div>;

  /** Any block that should rise into view on its own. */
  const Reveal = ({ children }: Kids) => <div data-reveal>{children}</div>;

  /** A row of animated numbers. */
  const Stats = ({ children }: Kids) => <dl className="lc-wide lc-stats">{children}</dl>;
  const Stat = ({ value, label }: { value: string; label: string }) => (
    <div className="lc-stat lc-tilt">
      <dt className="sr-only">{label}</dt>
      <dd className="lc-stat-value"><Count value={value} /></dd>
      <dd className="lc-stat-label">{label}</dd>
    </div>
  );
  /** Counts straight from the site's data: datasets, apps, npm packages, languages. */
  const EcosystemStats = () => (
    <Stats>
      <Stat value={num(datasets.length, lang)} label={a.stats.datasets} />
      <Stat value={num(storeApps.length, lang)} label={a.stats.apps} />
      <Stat value={num(packages.length, lang)} label={a.stats.packages} />
      <Stat value={num(locales.length, lang)} label={a.stats.languages} />
    </Stats>
  );

  /** A grid of tilting cards. */
  const Pillars = ({ children }: Kids) => <div className="lc-wide lc-pillars">{children}</div>;
  const Pillar = ({ icon = "sparkle", title: heading, n, children }: Kids & { icon?: IconName; title: string; n?: string }) => (
    <article className="lc-pillar lc-tilt">
      <span className="lc-pillar-glow" aria-hidden="true" />
      <div className="lc-pillar-top">
        <span className="lc-pillar-icon"><Icon name={icon} className="h-5 w-5" /></span>
        {n && <span className="lc-pillar-n" aria-hidden="true">{n}</span>}
      </div>
      <h3>{heading}</h3>
      <div className="lc-pillar-text">{children}</div>
    </article>
  );

  /** Pull quote. */
  const Quote = ({ children, cite }: Kids & { cite?: string }) => (
    <figure className="lc-quote" data-reveal>
      <span className="lc-quote-mark" aria-hidden="true">”</span>
      <blockquote>{children}</blockquote>
      {cite && <figcaption>{cite}</figcaption>}
    </figure>
  );

  /** A stack of layers in CSS 3D that opens up as it scrolls by, with a legend beside it. Bottom layer last. */
  const Layers = ({ children, caption }: Kids & { caption?: string }) => (
    <figure className="lc-wide lc-layers" style={{ ["--lp" as string]: 1 }}>
      <div className="lc-layers-stage" aria-hidden="true">
        <div className="lc-layers-stack">
          {[0, 1, 2, 3].map((i) => <span key={i} className="lc-layer-plane" style={{ ["--i" as string]: i }}><i /></span>)}
        </div>
      </div>
      <div>
        <ol className="lc-layers-legend">{children}</ol>
        {caption && <figcaption className="lc-layers-caption">{caption}</figcaption>}
      </div>
    </figure>
  );
  const Layer = ({ title: heading, children }: Kids & { title: string }) => (
    <li data-layer className="lc-layer">
      <strong>{heading}</strong>
      <span>{children}</span>
    </li>
  );

  /** Highlighted note. */
  const Callout = ({ title: heading, children }: Kids & { title?: string }) => (
    <aside className="lc-callout" data-reveal>
      <span className="lc-callout-icon"><Icon name="lightbulb" /></span>
      <div>{heading && <p className="lc-callout-title">{heading}</p>}{children}</div>
    </aside>
  );

  /** A cut gem between sections. */
  const Gem = () => <div className="lc-gem-divider" aria-hidden="true"><span /></div>;

  /** Laal's datasets, with their real sizes. `keys` picks some; default is all. */
  const Datasets = ({ keys }: { keys?: string }) => {
    const pick = keys ? keys.split(/[\s,]+/) : null;
    const list = datasets.filter((d) => !pick || pick.includes(d.key));
    return (
      <div className="lc-wide">
        <div className="lc-showcase lc-showcase-data">
          {list.map((d, i) => {
            const x = t.ecosystem.datasets[d.key];
            return (
              <a key={d.key} href={d.site ?? d.repo} {...ext} className="lc-data-card lc-tilt" style={{ ["--i" as string]: i }}>
                <span className="lc-data-disc" aria-hidden="true"><i /><i /><i /></span>
                <span className="lc-data-stat">{x.stat}</span>
                <span className="lc-data-name">{x.name}</span>
                <span className="lc-data-format" dir="ltr">{d.format}</span>
              </a>
            );
          })}
        </div>
        <p className="lc-showcase-more"><Link href={localePath(lang, "/datasets")} className="lc-link">{a.more.datasets}</Link></p>
      </div>
    );
  };

  /** The apps in the Laal store. */
  const Apps = () => (
    <div className="lc-wide">
      <div className="lc-showcase lc-showcase-apps">
        {storeApps.map((s) => {
          const x = t.storePage.apps[s.key];
          return (
            <a key={s.key} href={s.site} {...ext} className="lc-app-card lc-tilt" style={{ ["--c" as string]: s.color }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.icon} alt="" width={64} height={64} loading="lazy" className="lc-app-icon" />
              <span className="lc-app-name">{x.name}</span>
              <span className="lc-app-desc">{x.desc}</span>
            </a>
          );
        })}
      </div>
      <p className="lc-showcase-more"><Link href={localePath(lang, "/store")} className="lc-link">{a.more.store}</Link></p>
    </div>
  );

  /** Laal's npm packages. */
  const Packages = () => (
    <div className="lc-wide">
      <div className="lc-showcase lc-showcase-pkgs">
        {packages.map((p) => (
          <a key={p.key} href={p.npm} {...ext} className="lc-pkg-card lc-tilt" style={{ ["--c" as string]: p.accent }}>
            <code dir="ltr">npm i {p.name}</code>
            <span className="lc-pkg-title">{t.npmPage.pkgs[p.key].title}</span>
            <span className="lc-pkg-desc">{t.npmPage.pkgs[p.key].desc}</span>
          </a>
        ))}
      </div>
      <p className="lc-showcase-more">
        <Link href={localePath(lang, "/npm")} className="lc-link">{a.more.npm}</Link>
        <span aria-hidden="true"> · </span>
        <a href={NPM_ORG_URL} {...ext} className="lc-link" dir="ltr">@laal</a>
      </p>
    </div>
  );

  /** Barfi, the flagship learning app. */
  const Barfi = ({ children }: Kids) => (
    <div className="lc-wide lc-barfi" data-reveal>
      <div className="lc-barfi-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/barfi-wave.webp" alt={t.barfi.alt} loading="lazy" />
      </div>
      <div className="lc-barfi-body">
        <p className="lc-barfi-eyebrow">BARFI</p>
        <h3>{t.barfi.title}</h3>
        <div className="lc-barfi-text">{children ?? <p>{t.barfi.text}</p>}</div>
        <div className="lc-barfi-links">
          <Link href={localePath(lang, "/barfi")} className="dc-button inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-[#0b1a2c]">{t.barfi.more} <Icon name="arrow-up-right" /></Link>
          <a href={BARFI.web} {...ext} className="dc-button inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white">{t.storePage.web}</a>
        </div>
      </div>
    </div>
  );

  /** The closing call to support Laal: only ways the site already offers. */
  const Support = ({ title: heading, children }: Kids & { title: string }) => {
    const ways: { icon: IconName; label: string; href: string; external?: boolean }[] = [
      { icon: "code", label: a.support.github, href: GITHUB_URL, external: true },
      { icon: "lightbulb", label: a.support.ideas, href: localePath(lang, "/ideas") },
      { icon: "bolt", label: a.support.store, href: localePath(lang, "/store") },
      { icon: "list", label: a.support.datasets, href: localePath(lang, "/datasets") },
    ];
    return (
      <section className="lc-wide lc-support dc-border-run" data-reveal aria-label={heading}>
        <div className="lc-support-orb lc-support-orb-a" aria-hidden="true" />
        <div className="lc-support-orb lc-support-orb-b" aria-hidden="true" />
        <div className="lc-support-gem" aria-hidden="true"><span /><span /><span /></div>
        <p className="lc-support-eyebrow" dir="ltr">SUPPORT LAAL</p>
        <h2 className="lc-support-title">{heading}</h2>
        <div className="lc-support-text">{children}</div>
        <a href={GITHUB_URL} {...ext} data-magnetic className="dc-button dc-shine dc-cta-glow relative mt-8 inline-flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-l from-[#C8102E] to-[#7D0A24] px-7 py-4 text-sm font-extrabold text-white">
          {a.support.main} <Icon name="arrow-up-right" />
        </a>
        <ul className="lc-support-ways">
          {ways.map((w) => (
            <li key={w.href}>
              {w.external
                ? <a href={w.href} {...ext} className="lc-support-way"><Icon name={w.icon} /> {w.label}</a>
                : <Link href={w.href} className="lc-support-way"><Icon name={w.icon} /> {w.label}</Link>}
            </li>
          ))}
          <li><ArticleShare title={title} label={a.share} copied={a.copied} className="lc-support-way lc-support-share" /></li>
        </ul>
      </section>
    );
  };

  return {
    a: Anchor,
    h2: (p: ComponentPropsWithoutRef<"h2">) => <h2 className="lc-h2" {...p} />,
    h3: (p: ComponentPropsWithoutRef<"h3">) => <h3 className="lc-h3" {...p} />,
    blockquote: ({ children }: ComponentPropsWithoutRef<"blockquote">) => <Quote>{children}</Quote>,
    hr: () => <Gem />,
    Lead, Reveal, Stats, Stat, EcosystemStats, Pillars, Pillar, Quote, Layers, Layer, Callout, Gem,
    Datasets, Apps, Packages, Barfi, Support,
  };
}

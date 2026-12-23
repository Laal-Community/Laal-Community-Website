import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Principles } from "@/components/principles";
import { HomeCta } from "@/components/home-cta";
import { BarfiShowcase } from "@/components/barfi-showcase";
import { BuildApproach } from "@/components/build-approach";
import { JoinCommunity } from "@/components/join-community";
import { SiteFooter } from "@/components/site-footer";
import { MotionEnhancer } from "@/components/motion-enhancer";
import { getDictionary } from "@/dictionaries";
import { hasLocale, localeMeta } from "@/lib/i18n";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const { dir, htmlLang } = localeMeta[lang];
  return (
    <main dir={dir} lang={htmlLang} className="dc-site min-h-screen overflow-x-clip bg-[#090506] text-[#FED1DA] selection:bg-rose-300 selection:text-[#090506]">
      <MotionEnhancer />
      <SiteHeader />
      <Hero t={t} lang={lang} />
      <About t={t} />
      <HomeCta kind="datasets" t={t} lang={lang} />
      <Principles t={t} />
      <HomeCta kind="store" t={t} lang={lang} flip />
      <BarfiShowcase />
      <HomeCta kind="npm" t={t} lang={lang} />
      <BuildApproach t={t} />
      <JoinCommunity t={t} />
      <SiteFooter t={t} lang={lang} />
    </main>
  );
}

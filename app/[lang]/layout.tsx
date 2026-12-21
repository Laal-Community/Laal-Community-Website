import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Geist, Geist_Mono, Vazirmatn } from "next/font/google";
import { LITE_TEST } from "@/lib/lite";
import "../globals.css";
import "../motion.css";
import "../theme-light.css";
import { getDictionary } from "@/dictionaries";
import { hasLocale, localeMeta, locales, localePath } from "@/lib/i18n";
import { I18nProvider } from "@/components/i18n-provider";
import { JsonLd } from "@/components/json-ld";
import { SITE_URL, languagesFor, siteJsonLd } from "@/lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Self-hosted with the site (no request to Google, no render-blocking stylesheet), swapped in when ready.
const vazirmatn = Vazirmatn({ variable: "--font-vazirmatn", subsets: ["arabic", "latin"], display: "swap", fallback: ["Tahoma", "sans-serif"] });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090506" },
    { media: "(prefers-color-scheme: light)", color: "#fbf5f6" },
  ],
};

const KEYWORDS: Record<string, string[]> = {
  fa: ["لعل کامیونیتی", "لعل", "افغانستان", "فارسی", "دری", "پشتو", "برفی", "اپ آموزشی", "یادگیری برنامه‌نویسی", "دیتاست افغانستان", "ولایات افغانستان", "ولسوالی‌ها", "تقویم هجری شمسی", "ابزار فارسی"],
  ps: ["د لعل ټولنه", "لعل", "افغانستان", "پښتو", "فارسي", "برفي", "زده‌کړه", "پروګرامینګ", "ډېټاسېټ", "ولایتونه", "ولسوالۍ"],
  en: ["Laal Community", "Afghanistan", "Persian", "Dari", "Pashto", "Barfi", "learning app", "learn programming", "Afghanistan dataset", "Afghanistan provinces", "Afghanistan districts", "Solar Hijri calendar", "open data"],
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: "%s | Laal Community" },
    description: t.meta.description,
    applicationName: "Laal Community",
    keywords: KEYWORDS[lang],
    authors: [{ name: "Laal Community", url: "https://github.com/Laal-Community" }],
    creator: "Laal Community",
    publisher: "Laal Community",
    category: "technology",
    verification: { google: "gTVvXWgVqXKU6AfSRkuQa4O39VGzRS9zcA4y9eT3uUo" },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    alternates: {
      canonical: localePath(lang, "/"),
      languages: languagesFor("/"),
    },
    openGraph: { type: "website", siteName: "Laal Community", title: t.meta.title, description: t.meta.description, locale: localeMeta[lang].og, url: localePath(lang, "/") },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const meta = localeMeta[lang];
  return (
    <html lang={meta.htmlLang} dir={meta.dir} data-theme="dark" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} ${vazirmatn.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("dc-theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}if(${LITE_TEST})document.documentElement.dataset.lite="1";` }} />
      </head>
      <body className="min-h-full flex flex-col">
        <JsonLd data={siteJsonLd(meta.htmlLang, t.meta.description)} />
        <I18nProvider lang={lang} t={t}>{children}</I18nProvider>
      </body>
    </html>
  );
}

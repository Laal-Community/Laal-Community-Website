export const BARFI = {
  store: "https://myappkhana.com/en/app/barfi",
  web: "https://barfiaf.vercel.app/",
  repo: "https://github.com/Laal-Community/barfi",
};

/** Apps in the Laal store (/store). Only apps Laal Community built. Text lives in the dictionaries under storePage.apps. */
const GH = "https://github.com/Laal-Community/";
const PG = "https://laal-community.github.io/";

export type AppKey = "barfi" | "gheymat" | "mima" | "zakat" | "paymana" | "tarhsaz" | "rasid";
export type AppCategory = "learn" | "work" | "life" | "language";

export type StoreApp = {
  key: AppKey;
  en: string;
  category: AppCategory;
  icon: string;
  color: string;
  /** Where "Get" goes: the web app, or the store listing for Barfi. */
  site: string;
  /** A second way to get it, when there is one (Barfi's web version). */
  web?: string;
  repo: string;
  offline: boolean;
};

export const storeApps: StoreApp[] = [
  { key: "barfi", en: "Barfi", category: "learn", icon: "/barfi-wave.webp", color: "#4f9ee8", site: BARFI.store, web: BARFI.web, repo: BARFI.repo, offline: false },
  { key: "mima", en: "Mima Translator", category: "language", icon: "https://mima-translator.vercel.app/icons/icon-192.png", color: "#c9a46a", site: "https://mima-translator.vercel.app", repo: GH + "mima-translator", offline: false },
  { key: "zakat", en: "Zakat & Ushr", category: "life", icon: PG + "zakat-ushr-calculator/icons/icon-192.png", color: "#13896f", site: PG + "zakat-ushr-calculator/", repo: GH + "zakat-ushr-calculator", offline: true },
  { key: "paymana", en: "Paymana", category: "life", icon: PG + "paymana/icons/icon-192.png", color: "#3b63c4", site: PG + "paymana/", repo: GH + "paymana", offline: true },
  { key: "gheymat", en: "Gheymat-Chap", category: "work", icon: PG + "Gheymat-Chap/assets/android-chrome-192x192.png", color: "#059669", site: PG + "Gheymat-Chap/", repo: GH + "Gheymat-Chap", offline: true },
  { key: "rasid", en: "Rasid Khan", category: "work", icon: PG + "Rasid-Khan/assets/laal-community-logo.png", color: "#e0475f", site: PG + "Rasid-Khan/", repo: GH + "Rasid-Khan", offline: true },
  { key: "tarhsaz", en: "Tarhsaz", category: "work", icon: PG + "Tarhsaz/assets/apple-touch-icon.png", color: "#a855f7", site: PG + "Tarhsaz/", repo: GH + "Tarhsaz", offline: true },
];

export const storeCategories: AppCategory[] = ["learn", "language", "life", "work"];

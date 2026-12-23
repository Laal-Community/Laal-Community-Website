import type { Dictionary } from "@/dictionaries";

export type DatasetKey = keyof Dictionary["ecosystem"]["datasets"];

const GH = "https://github.com/Laal-Community/";
const PAGES = "https://laal-community.github.io/";

export type Dataset = {
  key: DatasetKey;
  en: string;
  repo: string;
  /** Browse/search page, when the dataset has one. */
  site?: string;
  /** Public JSON endpoint, when the dataset has one. */
  api?: string;
  format: string;
  langs: boolean;
};

/** Every dataset Laal Community publishes. Shown on the /datasets page. */
export const datasets: Dataset[] = [
  { key: "woluswali", en: "Afghanistan Districts", repo: GH + "datasets-afghanistan-woluswali", site: PAGES + "datasets-afghanistan-woluswali/", api: PAGES + "datasets-afghanistan-woluswali/api/AfghanistanDistricts", format: "JSON", langs: true },
  { key: "provinces", en: "Afghanistan Provinces", repo: GH + "dataset-afghanistan-provinces", site: PAGES + "dataset-afghanistan-provinces/", api: PAGES + "dataset-afghanistan-provinces/api/AfghanistanProvinces", format: "JSON", langs: true },
  { key: "calendar", en: "Solar Hijri Calendar", repo: GH + "dataset-solar-hijri-calendar", site: PAGES + "dataset-solar-hijri-calendar/", api: PAGES + "dataset-solar-hijri-calendar/api/solar-hijri-calendar", format: "JSON · CSV · TSV", langs: true },
  { key: "countries", en: "Country Codes", repo: GH + "dataset-country-codes", site: PAGES + "dataset-country-codes/", api: PAGES + "dataset-country-codes/api/country-codes", format: "JSON · CSV · TSV", langs: true },
  { key: "differences", en: "Afghan & Iranian Persian", repo: GH + "dataset-dari-persian-differences", site: PAGES + "dataset-dari-persian-differences/", api: PAGES + "dataset-dari-persian-differences/api/dari-persian-differences", format: "JSON · CSV · TSV", langs: false },
  { key: "places", en: "Cities & Villages", repo: GH + "dataset-afghanistan-cities-villages", site: PAGES + "dataset-afghanistan-cities-villages/", api: PAGES + "dataset-afghanistan-cities-villages/api/places", format: "JSON", langs: true },
  { key: "pashtoDict", en: "Pashto Dictionary", repo: GH + "dataset-pashto-dictionary", site: PAGES + "dataset-pashto-dictionary/", api: PAGES + "dataset-pashto-dictionary/api/pashto-dictionary", format: "JSON", langs: true },
  { key: "proverbs", en: "Proverbs & Idioms", repo: GH + "dataset-proverbs-idioms", site: PAGES + "dataset-proverbs-idioms/", api: PAGES + "dataset-proverbs-idioms/api/proverbs-idioms", format: "JSON", langs: true },
  { key: "names", en: "Afghan Names", repo: GH + "dataset-names", site: PAGES + "dataset-names/", api: PAGES + "dataset-names/api/names", format: "JSON", langs: true },
  { key: "history", en: "History of Afghanistan", repo: GH + "dataset-history-figures", site: PAGES + "dataset-history-figures/", api: PAGES + "dataset-history-figures/api/history-figures", format: "JSON", langs: true },
  { key: "spelling", en: "Dari Spelling", repo: GH + "dataset-dari-spelling", site: PAGES + "dataset-dari-spelling/", api: PAGES + "dataset-dari-spelling/api/spelling", format: "JSON", langs: false },
  { key: "units", en: "Local Units", repo: GH + "dataset-local-units", site: PAGES + "dataset-local-units/", api: PAGES + "dataset-local-units/api/local-units", format: "JSON", langs: true },
];

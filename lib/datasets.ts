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

/** Every dataset Laal Community publishes. Shared by the home ecosystem tab and the /datasets page. */
export const datasets: Dataset[] = [
  { key: "woluswali", en: "Afghanistan Districts", repo: GH + "datasets-afghanistan-woluswali", site: PAGES + "datasets-afghanistan-woluswali/", api: PAGES + "datasets-afghanistan-woluswali/api/AfghanistanDistricts", format: "JSON", langs: true },
  { key: "provinces", en: "Afghanistan Provinces", repo: GH + "dataset-afghanistan-provinces", site: PAGES + "dataset-afghanistan-provinces/", api: PAGES + "dataset-afghanistan-provinces/api/AfghanistanProvinces", format: "JSON", langs: true },
  { key: "calendar", en: "Solar Hijri Calendar", repo: GH + "dataset-solar-hijri-calendar", site: PAGES + "dataset-solar-hijri-calendar/", api: PAGES + "dataset-solar-hijri-calendar/api/solar-hijri-calendar", format: "JSON · CSV · TSV", langs: true },
  { key: "countries", en: "Country Codes", repo: GH + "dataset-country-codes", site: PAGES + "dataset-country-codes/", api: PAGES + "dataset-country-codes/api/country-codes", format: "JSON · CSV · TSV", langs: true },
  { key: "differences", en: "Afghan & Iranian Persian", repo: GH + "dataset-dari-persian-differences", site: PAGES + "dataset-dari-persian-differences/", api: PAGES + "dataset-dari-persian-differences/api/dari-persian-differences", format: "JSON · CSV · TSV", langs: false },
  { key: "vajeyab", en: "Vajeyab Dictionary Data", repo: GH + "vajeyab-data", format: "JSON · DMLex", langs: false },
  { key: "svgData", en: "SVG World Maps Data", repo: GH + "svg-world-maps-data", site: "https://svg-world-maps.vercel.app/", format: "SVG · TS", langs: false },
];

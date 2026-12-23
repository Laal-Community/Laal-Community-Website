/** npm packages Laal Community publishes (npm organization: @laal). Only packages built by Laal belong here. */
export const NPM_ORG_URL = "https://www.npmjs.com/org/laal";

export type PackageKey = "afnCurrency" | "afNum" | "afMap";

export type NpmPackage = {
  key: PackageKey;
  name: string;
  version: string;
  license: string;
  repo: string;
  npm: string;
  /** Accent used for the card glow and the 3D scene while this card is in view. */
  accent: string;
  tags: string[];
  example: string;
};

export const packages: NpmPackage[] = [
  {
    key: "afnCurrency",
    name: "afn-currency-text",
    version: "1.1.0",
    license: "MIT",
    repo: "https://github.com/Laal-Community/afn-currency-text",
    npm: "https://www.npmjs.com/package/afn-currency-text",
    accent: "#FF3B5C",
    tags: ["TypeScript", "ESM", "Dari", "Pashto"],
    example: `import numberToWords from "afn-currency-text";

numberToWords(15500, "ps");
// "پنځلس هزار او پنځه‌سوه افغانۍ"`,
  },
  {
    key: "afNum",
    name: "@laal/af-num-detector",
    version: "1.0.1",
    license: "MIT",
    repo: "https://github.com/Laal-Community/af-num-detector",
    npm: "https://www.npmjs.com/package/@laal/af-num-detector",
    accent: "#ff7a45",
    tags: ["Phone", "Bank BIN", "Luhn", "Dari", "Pashto"],
    example: `import { getOperatorName } from "@laal/af-num-detector";

getOperatorName("0093701234567", "ps");
// "افغان بېسیم"`,
  },
  {
    key: "afMap",
    name: "@laal/afghanistan-svg-map",
    version: "0.1.0",
    license: "MIT",
    repo: "https://github.com/Laal-Community/afghanistan-svg-map",
    npm: "https://www.npmjs.com/package/@laal/afghanistan-svg-map",
    accent: "#e8457f",
    tags: ["SVG", "React", "ISO 3166-2", "RTL"],
    example: `import { AfghanistanMap } from "@laal/afghanistan-svg-map/react";

<AfghanistanMap lang="ps" showLabels
  onProvinceClick={(p) => console.log(p.code)} />`,
  },
];

export const installAll = `npm i ${packages.map((p) => p.name).join(" ")}`;

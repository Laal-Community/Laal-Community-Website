/** Laal's fonts, shown on /fonts. Links checked 2027-01-01. */
export type LaalFont = {
  key: "laal" | "pixel";
  family: string;
  en: string;
  version: string;
  license: string;
  woff2: string;
  /** Self-hosted copy used on this site (same file as the tagged release). */
  local: string;
  repo: string;
  site: string;
  release: string;
  size: number;
  accent: string;
};

export const fonts: LaalFont[] = [
  {
    key: "laal",
    family: "Laal Lite",
    en: "Laal",
    version: "0.3.0",
    license: "OFL-1.1",
    woff2: "https://cdn.jsdelivr.net/gh/Laal-Community/laal-font@v0.3.0/fonts/LaalLite-Regular.woff2",
    local: "/fonts/LaalLite-Regular.woff2",
    repo: "https://github.com/Laal-Community/laal-font",
    site: "https://laal-community.github.io/laal-font/",
    release: "https://github.com/Laal-Community/laal-font/releases/latest",
    size: 26,
    accent: "#FF3B5C",
  },
  {
    key: "pixel",
    family: "Laal Pixel",
    en: "Laal Pixel",
    version: "1.0.0",
    license: "OFL-1.1",
    woff2: "https://cdn.jsdelivr.net/gh/Laal-Community/laal-pixel@v1.0.0/fonts/webfonts/LaalPixel-Regular.woff2",
    local: "/fonts/LaalPixel-Regular.woff2",
    repo: "https://github.com/Laal-Community/laal-pixel",
    site: "https://laal-community.github.io/laal-pixel/",
    release: "https://github.com/Laal-Community/laal-pixel/releases/latest",
    size: 36,
    accent: "#F59E0B",
  },
];

export const fontFaceCss = (f: LaalFont) =>
  `@font-face {\n  font-family: "${f.family}";\n  src: url("${f.woff2}") format("woff2");\n}`;

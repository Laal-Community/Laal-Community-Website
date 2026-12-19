import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Laal Community | لعل کامیونیتی",
    short_name: "Laal",
    description: "A tech community from Afghanistan building tools, datasets and learning apps in Persian and Pashto.",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "fa-AF",
    background_color: "#090506",
    theme_color: "#C8102E",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}

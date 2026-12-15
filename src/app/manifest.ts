import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HAQ Pakistan AI — Citizen Rights & Verified Legal Action",
    short_name: "HAQ Pakistan",
    description:
      "Understand your constitutional and statutory rights in Urdu, Roman Urdu, and English, find verified Pakistani laws and authorities, and generate formal complaints.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7F2",
    theme_color: "#123C32",
    orientation: "portrait-primary",
    lang: "en",
    icons: [
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Lora, Noto_Sans_Arabic } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const ibmPlex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
});

function getProductionUrl(): string {
  if (
    process.env.NEXT_PUBLIC_APP_URL &&
    !process.env.NEXT_PUBLIC_APP_URL.includes("localhost")
  ) {
    return process.env.NEXT_PUBLIC_APP_URL;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "https://haq-pakistan-ai.vercel.app";
}

export const viewport: Viewport = {
  themeColor: "#14362D",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(getProductionUrl()),
  title: {
    default: "HAQ Pakistan — Citizen Rights & Public Legal Guidance",
    template: "%s | HAQ Pakistan",
  },
  description:
    "Plain-language Pakistani citizen-rights information in Urdu, Roman Urdu, and English. Grounded in verified statutes, official authorities, and formal complaint procedures.",
  keywords: [
    "Pakistan citizen rights",
    "Punjab laws",
    "Pakistan Code",
    "Ombudsman Punjab complaint",
    "CrPC 22-A FIR",
    "Punjab Consumer Court",
    "Urdu legal guidance",
  ],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "HAQ Pakistan",
    title: "HAQ Pakistan — Citizen Rights & Public Legal Guidance",
    description:
      "Verified Pakistani statutory information, government authority directory, and bilingual complaint preparation for everyday citizens.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HAQ Pakistan Emblem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HAQ Pakistan — Citizen Rights & Public Legal Guidance",
    description:
      "Understand your rights in Urdu, Roman Urdu & English with verified Pakistani statutes.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "HAQ Pakistan",
    alternateName: "حق پاکستان",
    url: getProductionUrl(),
    inLanguage: ["en", "ur"],
    description:
      "Pakistani citizen-rights, human-verified statutory information, and complaint preparation service (Phase 1: Punjab & Federal Law).",
  };

  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${ibmPlex.variable} ${lora.variable} ${notoArabic.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1E2420]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <AppProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#14362D] focus:text-white"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-arabic",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#123C32",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "HAQ Pakistan AI — Citizen Rights & Verified Legal Action Platform",
    template: "%s | HAQ Pakistan AI",
  },
  description:
    "Understand your rights in Urdu, Roman Urdu, and English. Find human-verified Pakistani & Punjab laws, locate competent government authorities, and generate formal complaints.",
  keywords: [
    "Pakistan citizen rights",
    "Punjab laws",
    "Pakistan Code",
    "Ask Haq AI",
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
    siteName: "HAQ Pakistan AI",
    title: "HAQ Pakistan AI — Citizen Rights & Verified Legal Action",
    description:
      "Verified Pakistani statutory guidance, government authority directory, and bilingual complaint builder for everyday citizens.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HAQ Pakistan AI Shield Emblem",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "HAQ Pakistan AI — Citizen Rights & Verified Legal Action",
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
    name: "HAQ Pakistan AI",
    alternateName: "حق پاکستان اے آئی",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    inLanguage: ["en", "ur"],
    description:
      "Pakistani citizen-rights, human-verified statutory information, and complaint preparation platform (Phase 1: Punjab & Federal Law).",
  };

  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${notoArabic.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#202923]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <AppProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[#123C32] focus:text-white"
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

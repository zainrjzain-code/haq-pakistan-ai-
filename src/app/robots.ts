import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/ask",
          "/rights",
          "/laws",
          "/authorities",
          "/complaints",
          "/emergency",
          "/feedback",
          "/legal/",
        ],
        // Strictly block private citizen cases, uploaded documents, auth, APIs, and admin panel
        disallow: ["/dashboard", "/analyzer", "/admin", "/auth", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

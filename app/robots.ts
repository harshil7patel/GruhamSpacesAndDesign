import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/site-data";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = `https://${BRAND.domain}`;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio-portal", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

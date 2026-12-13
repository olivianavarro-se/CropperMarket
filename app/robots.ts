import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Login and sign-up stay crawlable so Google can read their noindex tag.
      disallow: [
        "/api/",
        "/dashboard",
        "/settings",
        "/auth/confirm",
        "/auth/reset-password",
        "/auth/forgot-password",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}

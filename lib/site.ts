import type { Metadata } from "next"

// The production domain redirects the bare domain to www, so www is the canonical host.
export const SITE_URL = "https://www.hayresource.com"
export const SITE_NAME = "HayResource"
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "HayResource - Hay Marketplace",
}

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString()
}

export function hayTypeSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/#/g, "no-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

type PageMetadataInput = {
  title: string
  description: string
  path: string
  image?: string | null
  noindex?: boolean
}

export function pageMetadata({ title, description, path, image, noindex }: PageMetadataInput): Metadata {
  const images = image ? [{ url: image, alt: title }] : [DEFAULT_OG_IMAGE]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images,
    },
    twitter: {
      card: image ? "summary" : "summary_large_image",
      title,
      description,
      images: images.map((i) => i.url),
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

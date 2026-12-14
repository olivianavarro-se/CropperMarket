import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/site"
import { getListingsByHayType, getPublicSuppliers, supplierLastModified } from "@/lib/public-listings"
import { getPlaceDirectory, placePath } from "@/lib/places"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/suppliers"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/hay"), changeFrequency: "daily", priority: 0.8 },
    { url: absoluteUrl("/hay-for-sale"), changeFrequency: "daily", priority: 0.8 },
  ]

  try {
    const { summaries } = await getPlaceDirectory()
    for (const place of Object.values(summaries)) {
      if (!place.indexable) continue
      entries.push({ url: absoluteUrl(placePath(place.slug)), changeFrequency: "daily", priority: 0.8 })
    }

    const suppliers = (await getPublicSuppliers()).filter((s) => s.indexable)
    for (const supplier of suppliers) {
      entries.push({
        url: absoluteUrl(`/suppliers/${supplier.id}`),
        lastModified: supplierLastModified(supplier),
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }

    const listingsByType = await getListingsByHayType()
    for (const [slug, listings] of listingsByType) {
      const lastModified = listings
        .map((l) => supplierLastModified(l.supplier))
        .filter((d): d is Date => Boolean(d))
        .sort((a, b) => b.getTime() - a.getTime())[0]
      entries.push({
        url: absoluteUrl(`/hay/${slug}`),
        lastModified,
        changeFrequency: "daily",
        priority: 0.7,
      })
    }
  } catch (error) {
    console.error("Sitemap: failed to load public listings", error)
  }

  return entries
}

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { JsonLd } from "@/components/seo/json-ld"
import { MapPage } from "@/components/map-page"
import { absoluteUrl, pageMetadata } from "@/lib/site"
import { getPlaceDirectorySafe, placePath } from "@/lib/places"

type Props = { params: Promise<{ place: string }> }

async function loadPlace(slug: string) {
  const { summaries } = await getPlaceDirectorySafe()
  return summaries[slug] ?? null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { place } = await params
  const summary = await loadPlace(place)
  if (!summary) return { title: "Location not found", robots: { index: false, follow: true } }

  const types = summary.hayTypes.map((t) => t.name)
  const typeTitle = types.length > 0 ? ` | ${types.slice(0, 2).join(", ")}${types.length > 2 ? " & More" : ""}` : ""
  return pageMetadata({
    title: `Hay for Sale in ${summary.label}${typeTitle}`,
    description: `Buy hay in ${summary.label}. ${summary.sentence} Compare hay types, bale sizes, and prices from local growers and brokers on the HayResource map.`,
    path: placePath(summary.slug),
    noindex: !summary.indexable,
  })
}

export default async function PlacePage({ params }: Props) {
  const { place } = await params
  const summary = await loadPlace(place)
  if (!summary) notFound()

  const url = absoluteUrl(placePath(summary.slug))
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "Hay for sale", item: absoluteUrl("/hay-for-sale") },
      { "@type": "ListItem", position: 3, name: summary.label, item: url },
    ],
  }
  const offersJsonLd =
    summary.offers.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Hay for sale in ${summary.label}`,
          url,
          itemListElement: summary.offers.map((offer, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: {
              "@type": "Product",
              name: `${offer.hayType} hay`,
              category: "Hay",
              offers: {
                "@type": "Offer",
                price: offer.price,
                priceCurrency: "USD",
                availability: "https://schema.org/InStock",
                url: absoluteUrl(`/suppliers/${offer.supplierId}`),
                seller: { "@type": "Organization", name: offer.supplierName },
              },
            },
          })),
        }
      : null

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />
      {offersJsonLd ? <JsonLd data={offersJsonLd} /> : null}
      <MapPage initialCity={summary.city} />
    </>
  )
}

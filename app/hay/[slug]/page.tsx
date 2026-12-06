import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MapPin } from "lucide-react"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { JsonLd } from "@/components/seo/json-ld"
import { PublicPage, SignInCallout } from "@/components/seo/public-page"
import { SupplierTypeBadge } from "@/components/seo/supplier-type-badge"
import { absoluteUrl, pageMetadata } from "@/lib/site"
import { getSellingUnitLabel, getStockUnitLabel } from "@/lib/unit-labels"
import {
  HAY_CATEGORIES,
  formatPlace,
  formatPrice,
  getHayCategory,
  getListingsByHayType,
  getPriceOptions,
} from "@/lib/public-listings"

export const revalidate = 3600

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  try {
    const listings = await getListingsByHayType()
    return Array.from(listings.keys()).map((slug) => ({ slug }))
  } catch {
    return []
  }
}

async function loadCategory(slug: string) {
  const category = getHayCategory(slug)
  if (!category) return null
  const listings = (await getListingsByHayType()).get(slug) ?? []
  return listings.length > 0 ? { category, listings } : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await loadCategory(slug)
  if (!data) return { title: "Hay type not found", robots: { index: false, follow: true } }

  const { category, listings } = data
  const places = Array.from(new Set(listings.map((l) => formatPlace(l.location)).filter(Boolean)))
  return pageMetadata({
    title: `${category.name} for Sale${places.length ? ` in ${places.slice(0, 2).join(" & ")}` : ""}`,
    description: `Find ${category.name.toLowerCase()} hay for sale from ${listings.length} local ${listings.length === 1 ? "listing" : "listings"}${places.length ? ` in ${places.slice(0, 3).join(", ")}` : ""}. Compare prices, bale types, and stock from hay growers and brokers on HayResource.`,
    path: `/hay/${category.slug}`,
  })
}

export default async function HayCategoryPage({ params }: Props) {
  const { slug } = await params
  const data = await loadCategory(slug)
  if (!data) notFound()
  const { category, listings } = data
  const otherCategories = HAY_CATEGORIES.filter((c) => c.slug !== category.slug)
  const liveSlugs = new Set((await getListingsByHayType()).keys())

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${category.name} for sale`,
    itemListElement: listings.map((l, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/suppliers/${l.supplier.id}`),
      name: l.supplier.business_name,
    })),
  }

  return (
    <PublicPage>
      <JsonLd data={itemListJsonLd} />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Hay for sale", path: "/hay" },
          { name: category.name, path: `/hay/${category.slug}` },
        ]}
      />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-hay-dark text-balance md:text-3xl">{category.name} for sale</h1>
        <p className="leading-relaxed text-hay-medium text-pretty">
          {listings.length} {listings.length === 1 ? "supplier is" : "suppliers are"} listing {category.name} hay on
          HayResource. Compare prices and stock below, then contact the grower or broker to arrange pickup or
          delivery.
        </p>
      </header>

      <ul className="flex flex-col gap-3">
        {listings.map(({ supplier, location, item }) => {
          const prices = getPriceOptions(item)
          return (
            <li key={item.id} className="flex flex-col gap-3 rounded-xl border border-hay-border bg-card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="font-semibold text-hay-dark">
                    <Link href={`/suppliers/${supplier.id}`} className="hover:underline underline-offset-4">
                      {supplier.business_name}
                    </Link>
                  </h2>
                  <p className="flex items-center gap-1 text-sm text-hay-medium">
                    <MapPin className="size-4" aria-hidden="true" />
                    {formatPlace(location)}
                  </p>
                </div>
                <SupplierTypeBadge type={supplier.supplier_type} />
              </div>
              {item.description ? (
                <p className="text-sm leading-relaxed text-hay-medium text-pretty">{item.description}</p>
              ) : null}
              <div className="flex flex-wrap items-end justify-between gap-3">
                {item.quantity && item.stock_unit ? (
                  <p className="text-sm text-hay-medium">
                    {item.quantity} {getStockUnitLabel(item.stock_unit)} in stock
                  </p>
                ) : (
                  <span />
                )}
                <div className="flex flex-wrap gap-4">
                  {prices.map((p) => (
                    <p key={p.unit} className="flex items-baseline gap-1">
                      <span className="text-lg font-semibold text-hay-dark">{formatPrice(p.price)}</span>
                      <span className="text-xs text-hay-medium">{getSellingUnitLabel(p.unit)}</span>
                    </p>
                  ))}
                </div>
              </div>
            </li>
          )
        })}
      </ul>

      <SignInCallout subject="these suppliers" />

      <section aria-labelledby="other-hay" className="flex flex-col gap-3">
        <h2 id="other-hay" className="text-base font-semibold text-hay-dark">
          Other hay for sale
        </h2>
        <ul className="flex flex-wrap gap-2">
          {otherCategories
            .filter((c) => liveSlugs.has(c.slug))
            .map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/hay/${c.slug}`}
                  className="inline-flex rounded-full border border-hay-border bg-card px-3 py-1 text-sm text-hay-dark hover:border-hay-gold"
                >
                  {c.name}
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </PublicPage>
  )
}

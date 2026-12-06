import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight, MapPin, Plus } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { PublicHero } from "@/components/seo/public-hero"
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

export function generateStaticParams() {
  return HAY_CATEGORIES.map((c) => ({ slug: c.slug }))
}

async function loadCategory(slug: string) {
  const category = getHayCategory(slug)
  if (!category) return null
  const all = await getListingsByHayType()
  return { category, listings: all.get(slug) ?? [], liveSlugs: new Set(all.keys()) }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const data = await loadCategory(slug)
  if (!data) return { title: "Hay type not found", robots: { index: false, follow: true } }

  const { category, listings } = data
  const places = Array.from(new Set(listings.map((l) => formatPlace(l.location)).filter(Boolean)))
  return pageMetadata({
    title: `${category.name} for Sale${places.length ? ` in ${places.slice(0, 2).join(" & ")}` : ""}`,
    description:
      listings.length > 0
        ? `Find ${category.name.toLowerCase()} hay for sale from ${listings.length} local ${listings.length === 1 ? "listing" : "listings"}${places.length ? ` in ${places.slice(0, 3).join(", ")}` : ""}. Compare prices, bale types, and stock from hay growers and brokers on HayResource.`
        : `${category.name} hay on HayResource. List your ${category.name.toLowerCase()} for free and reach buyers looking for hay.`,
    path: `/hay/${category.slug}`,
    // Empty categories are thin content, so they stay out of search results until someone lists stock.
    noindex: listings.length === 0,
  })
}

export default async function HayCategoryPage({ params }: Props) {
  const { slug } = await params
  const data = await loadCategory(slug)
  if (!data) notFound()
  const { category, listings, liveSlugs } = data
  const otherLive = HAY_CATEGORIES.filter((c) => c.slug !== category.slug && liveSlugs.has(c.slug))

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
    <PublicPage
      hero={
        <PublicHero
          active="hay"
          title={`${category.name} for sale`}
          description={
            listings.length > 0
              ? `${listings.length} ${listings.length === 1 ? "supplier is" : "suppliers are"} listing ${category.name} right now. Compare prices and stock, then contact the grower or broker to arrange pickup or delivery.`
              : `No one has ${category.name} listed right now.`
          }
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Hay for sale", path: "/hay" },
            { name: category.name, path: `/hay/${category.slug}` },
          ]}
        />
      }
    >
      {listings.length > 0 ? (
        <>
          <JsonLd data={itemListJsonLd} />
          <ul className="flex flex-col gap-4">
            {listings.map(({ supplier, location, item }) => {
              const prices = getPriceOptions(item)
              return (
                <li key={item.id}>
                  <Link
                    href={`/suppliers/${supplier.id}`}
                    className="group flex flex-col gap-4 rounded-2xl border border-hay-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-hay-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex min-w-0 flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-hay-dark">{supplier.business_name}</h2>
                        <SupplierTypeBadge type={supplier.supplier_type} />
                      </div>
                      <p className="flex items-center gap-1 text-sm text-hay-medium">
                        <MapPin className="size-4 shrink-0" aria-hidden="true" />
                        {formatPlace(location)}
                        {item.quantity && item.stock_unit ? (
                          <span>
                            {" · "}
                            {item.quantity} {getStockUnitLabel(item.stock_unit)} in stock
                          </span>
                        ) : null}
                      </p>
                      {item.description ? (
                        <p className="text-sm leading-relaxed text-hay-medium text-pretty">{item.description}</p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center justify-between gap-6 border-t border-hay-border pt-4 md:border-0 md:pt-0">
                      <div className="flex flex-col gap-1 md:items-end">
                        {prices.map((p) => (
                          <p key={p.unit} className="flex items-baseline gap-1">
                            <span className="text-xl font-semibold text-hay-dark">{formatPrice(p.price)}</span>
                            <span className="text-xs text-hay-medium">{getSellingUnitLabel(p.unit)}</span>
                          </p>
                        ))}
                      </div>
                      <span className="flex size-9 items-center justify-center rounded-full bg-hay-glow text-hay-dark transition-transform group-hover:translate-x-0.5">
                        <ArrowRight className="size-4" aria-hidden="true" />
                        <span className="sr-only">View {supplier.business_name}</span>
                      </span>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
          <SignInCallout subject="these suppliers" />
        </>
      ) : (
        <section className="flex flex-col items-start gap-4 rounded-2xl border-2 border-dashed border-hay-border p-6 md:p-8">
          <span className="flex size-10 items-center justify-center rounded-full bg-hay-glow text-hay-dark">
            <Plus className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-hay-dark">Have {category.name} to sell?</h2>
            <p className="text-sm leading-relaxed text-hay-medium text-pretty">
              Be the first supplier to list it. Listings are free and show up on the map and in search.
            </p>
          </div>
          <Link
            href="/auth/sign-up"
            className="inline-flex h-10 items-center gap-1 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-hay-gold"
          >
            Create a free listing
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      {otherLive.length > 0 ? (
        <section aria-labelledby="other-hay" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="other-hay" className="text-xl font-semibold text-hay-dark">
              {listings.length > 0 ? "Other hay for sale" : "Hay available now"}
            </h2>
            <Link href="/hay" className="flex items-center gap-1 text-sm font-medium text-hay-dark hover:text-hay-medium">
              All hay types
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {otherLive.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/hay/${c.slug}`}
                  className="inline-flex h-10 items-center rounded-full border border-hay-border bg-card px-4 text-sm font-medium text-hay-dark transition-colors hover:border-hay-gold hover:bg-hay-glow/40"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PublicPage>
  )
}

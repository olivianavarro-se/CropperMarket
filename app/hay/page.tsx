import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { PublicHero } from "@/components/seo/public-hero"
import { PublicPage } from "@/components/seo/public-page"
import { pageMetadata } from "@/lib/site"
import { getSellingUnitLabel } from "@/lib/unit-labels"
import { HAY_CATEGORIES, formatPrice, getListingsByHayType, lowestPrice } from "@/lib/public-listings"

export const revalidate = 3600

export const metadata = pageMetadata({
  title: "Hay for Sale by Type - Alfalfa, Bermuda, Timothy & More",
  description:
    "Shop hay for sale by type on HayResource: alfalfa, Bermuda, timothy, oat, Sudan grass, and more livestock feed from local hay growers and brokers.",
  path: "/hay",
})

export default async function HayTypesPage() {
  const listings = await getListingsByHayType()
  const categories = HAY_CATEGORIES.map((c) => {
    const items = listings.get(c.slug) ?? []
    return { ...c, count: items.length, from: lowestPrice(items.map((l) => l.item)) }
  })
  const available = categories.filter((c) => c.count > 0)
  const upcoming = categories.filter((c) => c.count === 0)

  return (
    <PublicPage
      hero={
        <PublicHero
          active="hay"
          title="Hay for sale by type"
          description="Alfalfa, Bermuda, Timothy, grass mixes and more. Pick a hay type to compare prices and stock from local growers and brokers."
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Hay for sale", path: "/hay" },
          ]}
        />
      }
    >
      <section aria-labelledby="available" className="flex flex-col gap-5">
        <h2 id="available" className="text-xl font-semibold text-hay-dark">
          Available now
        </h2>
        {available.length === 0 ? (
          <p className="text-hay-medium">No hay is listed right now. Check back soon.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {available.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/hay/${c.slug}`}
                  className="group flex h-full flex-col gap-4 rounded-2xl border border-hay-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-hay-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-hay-dark">{c.name}</h3>
                    <span className="rounded-full bg-grower-bg px-2.5 py-0.5 text-xs font-medium text-grower">
                      In stock
                    </span>
                  </div>
                  <div className="mt-auto flex items-end justify-between gap-3">
                    <div className="flex flex-col gap-0.5">
                      {c.from ? (
                        <p className="flex items-baseline gap-1">
                          <span className="text-xs text-hay-medium">From</span>
                          <span className="text-lg font-semibold text-hay-dark">{formatPrice(c.from.price)}</span>
                          <span className="text-xs text-hay-medium">{getSellingUnitLabel(c.from.unit)}</span>
                        </p>
                      ) : null}
                      <p className="text-sm text-hay-medium">
                        {c.count} {c.count === 1 ? "listing" : "listings"}
                      </p>
                    </div>
                    <span className="flex size-9 items-center justify-center rounded-full bg-hay-glow text-hay-dark transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="size-4" aria-hidden="true" />
                      <span className="sr-only">See {c.name} for sale</span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {upcoming.length > 0 ? (
        <section aria-labelledby="upcoming" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="upcoming" className="text-xl font-semibold text-hay-dark">
              Not listed yet
            </h2>
            <p className="text-sm text-hay-medium">
              No supplier has these in stock right now. Growers can be the first to list them.
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {upcoming.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/hay/${c.slug}`}
                  className="inline-flex h-10 items-center rounded-full border border-dashed border-hay-border px-4 text-sm text-hay-medium transition-colors hover:border-hay-gold hover:bg-card hover:text-hay-dark"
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

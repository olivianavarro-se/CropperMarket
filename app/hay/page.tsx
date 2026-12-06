import Link from "next/link"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { PublicPage } from "@/components/seo/public-page"
import { pageMetadata } from "@/lib/site"
import { HAY_CATEGORIES, getListingsByHayType } from "@/lib/public-listings"

export const revalidate = 3600

export const metadata = pageMetadata({
  title: "Hay for Sale by Type - Alfalfa, Bermuda, Timothy & More",
  description:
    "Shop hay for sale by type on HayResource: alfalfa, Bermuda, timothy, oat, Sudan grass, and more livestock feed from local hay growers and brokers.",
  path: "/hay",
})

export default async function HayTypesPage() {
  const listings = await getListingsByHayType()
  const categories = HAY_CATEGORIES.map((c) => ({ ...c, count: listings.get(c.slug)?.length ?? 0 })).filter(
    (c) => c.count > 0,
  )

  return (
    <PublicPage>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Hay for sale", path: "/hay" },
        ]}
      />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-hay-dark text-balance md:text-3xl">Hay for sale by type</h1>
        <p className="leading-relaxed text-hay-medium text-pretty">
          Compare current listings for each kind of hay and livestock feed, with prices from local{" "}
          <Link href="/suppliers" className="text-hay-dark underline underline-offset-4">
            hay growers and brokers
          </Link>
          .
        </p>
      </header>

      {categories.length === 0 ? (
        <p className="text-hay-medium">No hay is listed right now. Check back soon.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/hay/${c.slug}`}
                className="flex h-full flex-col gap-1 rounded-xl border border-hay-border bg-card p-4 transition-colors hover:border-hay-gold"
              >
                <h2 className="font-semibold text-hay-dark">{c.name}</h2>
                <p className="text-sm text-hay-medium">
                  {c.count} {c.count === 1 ? "listing" : "listings"}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PublicPage>
  )
}

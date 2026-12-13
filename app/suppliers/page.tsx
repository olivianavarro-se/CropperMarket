import Link from "next/link"
import { ArrowRight, Plus } from "lucide-react"
import { PublicHero } from "@/components/seo/public-hero"
import { PublicPage } from "@/components/seo/public-page"
import { SupplierCard } from "@/components/seo/supplier-card"
import { pageMetadata } from "@/lib/site"
import { getListingsByHayType, getPublicSuppliers, HAY_CATEGORIES } from "@/lib/public-listings"

export const revalidate = 3600

export const metadata = pageMetadata({
  title: "Hay Suppliers, Growers & Brokers",
  description:
    "Browse hay growers and hay brokers on HayResource. Compare hay types, current inventory, prices, and services like hay squeeze and hay transport from local suppliers.",
  path: "/suppliers",
})

export default async function SuppliersPage() {
  const suppliers = (await getPublicSuppliers()).filter((s) => s.indexable)
  const listings = await getListingsByHayType()
  const liveTypes = HAY_CATEGORIES.filter((c) => listings.has(c.slug))

  return (
    <PublicPage
      hero={
        <PublicHero
          active="suppliers"
          title="Hay suppliers, growers & brokers"
          description="Find hay for sale from local growers and brokers. Each supplier lists what they have in stock, their prices, and services like hay squeeze and delivery."
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Suppliers", path: "/suppliers" },
          ]}
        />
      }
    >
      <section aria-labelledby="supplier-list" className="flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="supplier-list" className="text-xl font-semibold text-hay-dark">
            {suppliers.length} {suppliers.length === 1 ? "supplier" : "suppliers"} with hay in stock
          </h2>
        </div>
        <ul className="grid gap-4 md:grid-cols-2">
          {suppliers.map((supplier) => (
            <li key={supplier.id}>
              <SupplierCard supplier={supplier} />
            </li>
          ))}
          <li>
            <Link
              href="/auth/sign-up"
              className="group flex h-full min-h-48 flex-col items-start justify-center gap-3 rounded-2xl border-2 border-dashed border-hay-border p-5 transition-colors hover:border-hay-gold hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-hay-glow text-hay-dark">
                <Plus className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold text-hay-dark">Selling hay?</span>
              <span className="text-sm leading-relaxed text-hay-medium text-pretty">
                List your farm or brokerage for free and reach buyers searching for hay near you.
              </span>
              <span className="flex items-center gap-1 text-sm font-medium text-hay-dark">
                Create a free listing
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {liveTypes.length > 0 ? (
        <section aria-labelledby="shop-by-type" className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="shop-by-type" className="text-xl font-semibold text-hay-dark">
              Shop by hay type
            </h2>
            <Link
              href="/hay"
              className="flex items-center gap-1 text-sm font-medium text-hay-dark hover:text-hay-medium"
            >
              All hay types
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="flex flex-wrap gap-2">
            {liveTypes.map((c) => (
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

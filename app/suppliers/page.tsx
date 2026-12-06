import Link from "next/link"
import { MapPin } from "lucide-react"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { PublicPage } from "@/components/seo/public-page"
import { SupplierTypeBadge } from "@/components/seo/supplier-type-badge"
import { pageMetadata } from "@/lib/site"
import { getPublicSuppliers, supplierHayTypes, supplierPlaces } from "@/lib/public-listings"

export const revalidate = 3600

export const metadata = pageMetadata({
  title: "Hay Suppliers, Growers & Brokers",
  description:
    "Browse hay growers and hay brokers on HayResource. Compare hay types, current inventory, prices, and services like hay squeeze and hay transport from local suppliers.",
  path: "/suppliers",
})

export default async function SuppliersPage() {
  const suppliers = (await getPublicSuppliers()).filter((s) => s.indexable)

  return (
    <PublicPage>
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Suppliers", path: "/suppliers" },
        ]}
      />
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-hay-dark text-balance md:text-3xl">
          Hay suppliers, growers &amp; brokers
        </h1>
        <p className="leading-relaxed text-hay-medium text-pretty">
          Find hay for sale from growers and brokers on HayResource. Each supplier lists the hay they have in stock,
          their prices, and services like hay squeeze and transport.{" "}
          <Link href="/hay" className="text-hay-dark underline underline-offset-4">
            Browse by hay type
          </Link>{" "}
          or{" "}
          <Link href="/" className="text-hay-dark underline underline-offset-4">
            search the map
          </Link>
          .
        </p>
      </header>

      {suppliers.length === 0 ? (
        <p className="text-hay-medium">No suppliers are listing hay right now. Check back soon.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {suppliers.map((supplier) => {
            const hay = supplierHayTypes(supplier)
            return (
              <li key={supplier.id}>
                <Link
                  href={`/suppliers/${supplier.id}`}
                  className="flex h-full flex-col gap-2 rounded-xl border border-hay-border bg-card p-4 transition-colors hover:border-hay-gold"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold text-hay-dark">{supplier.business_name}</h2>
                    <SupplierTypeBadge type={supplier.supplier_type} />
                  </div>
                  <p className="flex items-center gap-1 text-sm text-hay-medium">
                    <MapPin className="size-4" aria-hidden="true" />
                    {supplierPlaces(supplier).join(" · ")}
                  </p>
                  <p className="text-sm leading-relaxed text-hay-medium">
                    {hay.slice(0, 5).join(", ")}
                    {hay.length > 5 ? ` and ${hay.length - 5} more` : ""}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </PublicPage>
  )
}

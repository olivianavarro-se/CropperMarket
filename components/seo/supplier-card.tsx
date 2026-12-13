import Link from "next/link"
import { ArrowRight, Box, MapPin, Truck } from "lucide-react"
import { SupplierTypeBadge } from "@/components/seo/supplier-type-badge"
import { getSellingUnitLabel } from "@/lib/unit-labels"
import {
  formatPrice,
  lowestPrice,
  supplierHayTypes,
  supplierPlaces,
  type PublicSupplier,
} from "@/lib/public-listings"

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("")
}

export function SupplierCard({ supplier }: { supplier: PublicSupplier }) {
  const hay = supplierHayTypes(supplier)
  const places = supplierPlaces(supplier)
  const items = supplier.locations.flatMap((l) => l.inventory)
  const from = lowestPrice(items)
  const squeeze = supplier.locations.some((l) => l.offers_squeeze)
  const transport = supplier.locations.some((l) => l.offers_transport || l.delivery_available)

  return (
    <Link
      href={`/suppliers/${supplier.id}`}
      className="group flex h-full flex-col gap-4 rounded-2xl border border-hay-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-hay-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold"
    >
      <div className="flex items-start gap-3">
        {supplier.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={supplier.logo_url}
            alt=""
            width={48}
            height={48}
            className="size-12 shrink-0 rounded-full border border-hay-border object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-hay-glow text-sm font-semibold text-hay-dark"
          >
            {initials(supplier.business_name)}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-lg font-semibold leading-tight text-hay-dark text-balance">{supplier.business_name}</h2>
            <SupplierTypeBadge type={supplier.supplier_type} />
          </div>
          {places.length > 0 ? (
            <p className="flex items-center gap-1 text-sm text-hay-medium">
              <MapPin className="size-4 shrink-0" aria-hidden="true" />
              {places.join(" · ")}
            </p>
          ) : null}
        </div>
      </div>

      <ul className="flex flex-wrap gap-1.5" aria-label="Hay in stock">
        {hay.slice(0, 6).map((name) => (
          <li key={name} className="rounded-full bg-hay-bg-alt px-2.5 py-1 text-xs font-medium text-hay-dark">
            {name}
          </li>
        ))}
        {hay.length > 6 ? (
          <li className="rounded-full px-2.5 py-1 text-xs text-hay-medium">+{hay.length - 6} more</li>
        ) : null}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-3 border-t border-hay-border pt-4">
        <div className="flex flex-col gap-1.5">
          {from ? (
            <p className="flex items-baseline gap-1">
              <span className="text-xs text-hay-medium">From</span>
              <span className="text-lg font-semibold text-hay-dark">{formatPrice(from.price)}</span>
              <span className="text-xs text-hay-medium">{getSellingUnitLabel(from.unit)}</span>
            </p>
          ) : null}
          {squeeze || transport ? (
            <div className="flex flex-wrap gap-3 text-xs">
              {squeeze ? (
                <span className="flex items-center gap-1 text-squeeze">
                  <Box className="size-3.5" aria-hidden="true" />
                  Hay squeeze
                </span>
              ) : null}
              {transport ? (
                <span className="flex items-center gap-1 text-transport">
                  <Truck className="size-3.5" aria-hidden="true" />
                  Delivery
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
        <span className="flex items-center gap-1 text-sm font-medium text-hay-dark">
          View hay
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

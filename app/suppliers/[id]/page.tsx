import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { PublicHero } from "@/components/seo/public-hero"
import { JsonLd } from "@/components/seo/json-ld"
import { PublicPage, SignInCallout } from "@/components/seo/public-page"
import { InventoryList } from "@/components/seo/inventory-list"
import { SupplierTypeBadge } from "@/components/seo/supplier-type-badge"
import { absoluteUrl, pageMetadata } from "@/lib/site"
import { placePath, placeSlug } from "@/lib/places"
import {
  getPublicSupplier,
  getPublicSuppliers,
  getHayCategoryByName,
  formatPlace,
  supplierHayTypes,
  supplierPlaces,
  supplierTypeLabel,
} from "@/lib/public-listings"

export const revalidate = 3600

type Props = { params: Promise<{ id: string }> }

export async function generateStaticParams() {
  try {
    return (await getPublicSuppliers()).filter((s) => s.indexable).map((s) => ({ id: s.id }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supplier = await getPublicSupplier(id)
  if (!supplier) return { title: "Supplier not found", robots: { index: false, follow: true } }

  const places = supplierPlaces(supplier)
  const where = places[0] ?? "your area"
  const hay = supplierHayTypes(supplier)
  const hayList = hay.slice(0, 4).join(", ")

  return pageMetadata({
    title: `${supplier.business_name} - Hay for Sale in ${where}`,
    description: `${supplier.business_name} is a ${supplierTypeLabel(supplier.supplier_type).toLowerCase()} in ${places.join(" and ") || where} with ${hayList}${hay.length > 4 ? " and more" : ""} for sale. See current hay inventory and prices on HayResource.`,
    path: `/suppliers/${supplier.id}`,
    image: supplier.logo_url,
    noindex: !supplier.indexable,
  })
}

export default async function SupplierPage({ params }: Props) {
  const { id } = await params
  const supplier = await getPublicSupplier(id)
  if (!supplier) notFound()

  const places = supplierPlaces(supplier)
  const hayCategories = supplierHayTypes(supplier)
    .map(getHayCategoryByName)
    .filter((c): c is NonNullable<typeof c> => c !== null)
  const primaryLocation = supplier.locations[0]

  const businessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": absoluteUrl(`/suppliers/${supplier.id}#business`),
    name: supplier.business_name,
    url: absoluteUrl(`/suppliers/${supplier.id}`),
    ...(supplier.description ? { description: supplier.description } : {}),
    ...(supplier.logo_url ? { image: supplier.logo_url, logo: supplier.logo_url } : {}),
    address: {
      "@type": "PostalAddress",
      ...(primaryLocation.address ? { streetAddress: primaryLocation.address } : {}),
      ...(primaryLocation.city ? { addressLocality: primaryLocation.city } : {}),
      ...(primaryLocation.state ? { addressRegion: primaryLocation.state } : {}),
      ...(primaryLocation.zip_code ? { postalCode: primaryLocation.zip_code } : {}),
      addressCountry: "US",
    },
  }

  return (
    <PublicPage
      hero={
        <PublicHero
          active="suppliers"
          title={supplier.business_name}
          description={supplier.description ?? undefined}
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Suppliers", path: "/suppliers" },
            { name: supplier.business_name, path: `/suppliers/${supplier.id}` },
          ]}
        >
          <div className="flex flex-wrap items-center gap-3 text-sm text-hay-bg/85">
            {supplier.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={supplier.logo_url}
                alt={`${supplier.business_name} logo`}
                width={40}
                height={40}
                className="size-10 rounded-full border border-hay-bg/40 bg-hay-bg object-cover"
              />
            ) : null}
            <SupplierTypeBadge type={supplier.supplier_type} />
            {places.length > 0 ? (
              <span className="flex items-center gap-1">
                <MapPin className="size-4" aria-hidden="true" />
                {places.join(" · ")}
              </span>
            ) : null}
          </div>
        </PublicHero>
      }
    >
      <JsonLd data={businessJsonLd} />

      {supplier.locations.map((location) => {
        const headingId = `location-${location.id}`
        const place = formatPlace(location)
        return (
          <section key={location.id} aria-labelledby={headingId} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 id={headingId} className="text-lg font-semibold text-hay-dark">
                {location.name ? `${location.name}${place ? ` - ${place}` : ""}` : `Hay for sale in ${place}`}
              </h2>
              {location.address || place ? (
                <address className="not-italic text-sm text-hay-medium">
                  {[location.address, [place, location.zip_code].filter(Boolean).join(" ")].filter(Boolean).join(", ")}
                </address>
              ) : null}
              {location.city && placeSlug(location.city, location.state) ? (
                <Link
                  href={placePath(placeSlug(location.city, location.state))}
                  className="w-fit text-sm font-medium text-hay-dark underline underline-offset-4 hover:text-hay-medium"
                >
                  {`See all hay for sale in ${place}`}
                </Link>
              ) : null}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {location.delivery_available ? <Badge variant="outline">Delivery available</Badge> : null}
                {location.offers_squeeze ? (
                  <Badge variant="outline" className="bg-squeeze-bg border-squeeze-border text-squeeze">
                    Hay squeeze
                  </Badge>
                ) : null}
                {location.offers_transport ? (
                  <Badge variant="outline" className="bg-transport-bg border-transport-border text-transport">
                    Hay transport
                  </Badge>
                ) : null}
              </div>
            </div>
            <InventoryList items={location.inventory} />
          </section>
        )
      })}

      <SignInCallout subject={supplier.business_name} />

      {hayCategories.length > 0 ? (
        <section aria-labelledby="more-hay" className="flex flex-col gap-3">
          <h2 id="more-hay" className="text-base font-semibold text-hay-dark">
            Compare with other suppliers
          </h2>
          <ul className="flex flex-wrap gap-2">
            {hayCategories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/hay/${c.slug}`}
                  className="inline-flex rounded-full border border-hay-border bg-card px-3 py-1 text-sm text-hay-dark hover:border-hay-gold"
                >
                  {c.name} for sale
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </PublicPage>
  )
}

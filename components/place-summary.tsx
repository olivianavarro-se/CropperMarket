import Link from "next/link"
import { MapPin } from "lucide-react"
import { formatPrice } from "@/lib/public-listings"
import { getSellingUnitLabel } from "@/lib/unit-labels"
import { NEARBY_MILES, placePath, type PlaceSummary as PlaceSummaryData } from "@/lib/places"

export function PlaceSummary({ summary, headingLevel = "h1" }: { summary: PlaceSummaryData; headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel
  return (
    <section aria-label={`Hay for sale in ${summary.label}`} className="flex flex-col gap-3 rounded-2xl border border-hay-border bg-card p-4">
      <div className="flex flex-col gap-1">
        <Heading className="text-xl font-semibold text-foreground text-balance">Buy hay in {summary.label}</Heading>
        <p className="text-sm leading-relaxed text-hay-medium text-pretty">{summary.sentence}</p>
      </div>

      {summary.hayTypes.length > 0 ? (
        <ul className="flex flex-wrap gap-2" aria-label="Hay types available">
          {summary.hayTypes.map((type) => {
            const content = (
              <>
                <span className="font-medium text-hay-dark">{type.name}</span>
                {type.from ? (
                  <span className="text-hay-medium">
                    from {formatPrice(type.from.price)} {getSellingUnitLabel(type.from.unit)}
                  </span>
                ) : null}
              </>
            )
            const chipClass =
              "inline-flex items-center gap-1 rounded-full border border-hay-border bg-hay-bg px-3 py-1 text-xs"
            return (
              <li key={type.name}>
                {type.slug ? (
                  <Link href={`/hay/${type.slug}`} className={`${chipClass} transition-colors hover:border-hay-gold`}>
                    {content}
                  </Link>
                ) : (
                  <span className={chipClass}>{content}</span>
                )}
              </li>
            )
          })}
        </ul>
      ) : null}

      {summary.suppliers.length > 0 ? (
        <p className="text-sm leading-relaxed text-hay-medium">
          <span className="font-medium text-hay-dark">Suppliers: </span>
          {summary.suppliers.map((supplier, index) => (
            <span key={supplier.id}>
              {index > 0 ? ", " : null}
              <Link href={`/suppliers/${supplier.id}`} className="text-hay-dark underline-offset-2 hover:underline">
                {supplier.name}
              </Link>
              {supplier.miles !== null ? ` (about ${supplier.miles} mi)` : null}
            </span>
          ))}
        </p>
      ) : null}

      {summary.nearbyPlaces.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="flex items-center gap-1 font-medium text-hay-dark">
            <MapPin className="size-4" aria-hidden="true" />
            Also within {NEARBY_MILES} miles:
          </span>
          {summary.nearbyPlaces.map((place) => (
            <Link key={place.slug} href={placePath(place.slug)} className="text-hay-dark underline-offset-2 hover:underline">
              {place.label} <span className="text-hay-medium">({place.miles} mi)</span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  )
}

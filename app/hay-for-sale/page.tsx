import Link from "next/link"
import { ArrowRight, MapPin } from "lucide-react"
import { PublicHero } from "@/components/seo/public-hero"
import { PublicPage } from "@/components/seo/public-page"
import { pageMetadata } from "@/lib/site"
import { getPlaceDirectorySafe, placePath } from "@/lib/places"

export const revalidate = 3600

export const metadata = pageMetadata({
  title: "Buy Hay by Location - Hay for Sale Near You",
  description:
    "Find hay for sale by city. See which growers and brokers list alfalfa, Bermuda, and other hay near you, with prices and stock on the HayResource map.",
  path: "/hay-for-sale",
})

export default async function HayForSaleIndexPage() {
  const { summaries } = await getPlaceDirectorySafe()
  const places = Object.values(summaries)
    .filter((p) => p.indexable)
    .sort((a, b) => a.label.localeCompare(b.label))

  return (
    <PublicPage
      hero={
        <PublicHero
          active="locations"
          title="Buy hay by location"
          description="Pick a city to see hay for sale there and within 35 miles, on the map."
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "Hay for sale", path: "/hay-for-sale" },
          ]}
        />
      }
    >
      {places.length === 0 ? (
        <p className="text-hay-medium">No locations are listed right now. Check back soon.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((place) => (
            <li key={place.slug}>
              <Link
                href={placePath(place.slug)}
                className="group flex h-full flex-col gap-3 rounded-2xl border border-hay-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-hay-gold hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold"
              >
                <h2 className="flex items-center gap-2 text-lg font-semibold text-hay-dark">
                  <MapPin className="size-4 shrink-0" aria-hidden="true" />
                  Hay for sale in {place.label}
                </h2>
                <p className="text-sm leading-relaxed text-hay-medium text-pretty">{place.sentence}</p>
                <span className="mt-auto flex items-center gap-1 text-sm font-medium text-hay-dark">
                  View on map
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PublicPage>
  )
}

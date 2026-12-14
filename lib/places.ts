import { cache } from "react"
import { createPublicClient } from "@/lib/supabase/public"
import { hayTypeSlug } from "@/lib/site"
import {
  getHayCategoryByName,
  getPublicSuppliers,
  lowestPrice,
  type HayListing,
  type PricingOption,
} from "@/lib/public-listings"

export const NEARBY_MILES = 35

type LatLng = { lat: number; lng: number }

export type PlaceOffer = {
  supplierId: string
  supplierName: string
  hayType: string
  price: number
  unit: string
}

export type PlaceSummary = {
  slug: string
  city: string
  state: string | null
  label: string
  center: LatLng | null
  sentence: string
  supplierCount: number
  nearbySupplierCount: number
  hayTypes: { name: string; slug: string | null; from: PricingOption | null }[]
  suppliers: { id: string; name: string; miles: number | null }[]
  nearbyPlaces: { slug: string; label: string; miles: number }[]
  offers: PlaceOffer[]
  /** Only places with at least one real public listing within NEARBY_MILES are shown to search engines. */
  indexable: boolean
}

export type PlaceDirectory = {
  summaries: Record<string, PlaceSummary>
  slugByCity: Record<string, string>
}

export function placeSlug(city: string, state?: string | null) {
  return hayTypeSlug([city, state].filter(Boolean).join(" "))
}

export function placePath(slug: string) {
  return `/hay-for-sale/${slug}`
}

function milesBetween(a: LatLng, b: LatLng) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 3958.8 * 2 * Math.asin(Math.sqrt(h))
}

function toLatLng(lat: unknown, lng: unknown): LatLng | null {
  const la = Number(lat)
  const ln = Number(lng)
  return la && ln && !Number.isNaN(la) && !Number.isNaN(ln) ? { lat: la, lng: ln } : null
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

type RawPlace = { slug: string; city: string; state: string | null; points: LatLng[] }

// Every city that has a location listing hay, matching the map's City filter (test farms included).
const getPlaces = cache(async (): Promise<RawPlace[]> => {
  const { data, error } = await createPublicClient()
    .from("locations")
    .select("city, state, latitude, longitude, inventory ( id )")
  if (error) throw error

  const places = new Map<string, RawPlace>()
  for (const row of data ?? []) {
    const city = row.city?.trim()
    if (!city || !row.inventory?.length) continue
    const state = row.state?.trim() || null
    const slug = placeSlug(city, state)
    if (!slug) continue
    const place: RawPlace = places.get(slug) ?? { slug, city, state, points: [] }
    const point = toLatLng(row.latitude, row.longitude)
    if (point) place.points.push(point)
    places.set(slug, place)
  }
  return [...places.values()]
})

function centerOf(points: LatLng[]): LatLng | null {
  if (points.length === 0) return null
  return {
    lat: points.reduce((sum, p) => sum + p.lat, 0) / points.length,
    lng: points.reduce((sum, p) => sum + p.lng, 0) / points.length,
  }
}

function describe(label: string, inCity: HayListing[], nearbySuppliers: number, inCitySuppliers: number) {
  const types = new Set(inCity.map((l) => l.item.product_name)).size
  if (inCity.length > 0) {
    const more = nearbySuppliers > 0 ? `, plus ${plural(nearbySuppliers, "more supplier")} within ${NEARBY_MILES} miles` : ""
    return `${plural(types, "hay type")} from ${plural(inCitySuppliers, "supplier")} in ${label}${more}.`
  }
  if (nearbySuppliers > 0) {
    return `No suppliers list hay in ${label} yet, but ${plural(nearbySuppliers, "supplier")} within ${NEARBY_MILES} miles ${nearbySuppliers === 1 ? "does" : "do"}.`
  }
  return `No public hay listings in ${label} yet. New growers and brokers join regularly, so check back soon.`
}

export const getPlaceDirectory = cache(async (): Promise<PlaceDirectory> => {
  const [places, suppliers] = await Promise.all([getPlaces(), getPublicSuppliers()])

  const listings: (HayListing & { slug: string; point: LatLng | null })[] = []
  for (const supplier of suppliers.filter((s) => s.indexable)) {
    for (const location of supplier.locations) {
      if (!location.city?.trim()) continue
      const slug = placeSlug(location.city.trim(), location.state?.trim())
      const point = toLatLng(location.latitude, location.longitude)
      for (const item of location.inventory) listings.push({ supplier, location, item, slug, point })
    }
  }

  const centers = new Map(places.map((p) => [p.slug, centerOf(p.points)]))
  const summaries: Record<string, PlaceSummary> = {}

  for (const place of places) {
    const center = centers.get(place.slug) ?? null
    const label = place.state ? `${place.city}, ${place.state}` : place.city

    const distance = (l: { point: LatLng | null }) => (center && l.point ? milesBetween(center, l.point) : null)
    const inCity = listings.filter((l) => l.slug === place.slug)
    const nearby = listings.filter((l) => {
      if (l.slug === place.slug) return false
      const miles = distance(l)
      return miles !== null && miles <= NEARBY_MILES
    })

    const inCitySupplierIds = new Set(inCity.map((l) => l.supplier.id))
    const nearbySupplierIds = new Set(nearby.map((l) => l.supplier.id).filter((id) => !inCitySupplierIds.has(id)))

    const typeSource = inCity.length > 0 ? inCity : nearby
    const typeNames = [...new Set(typeSource.map((l) => l.item.product_name))]
    const hayTypes = typeNames.map((name) => ({
      name,
      slug: getHayCategoryByName(name)?.slug ?? null,
      from: lowestPrice(typeSource.filter((l) => l.item.product_name === name).map((l) => l.item)),
    }))

    const supplierMap = new Map<string, { id: string; name: string; miles: number | null }>()
    for (const l of [...inCity, ...nearby]) {
      if (supplierMap.has(l.supplier.id)) continue
      const miles = l.slug === place.slug ? null : Math.round(distance(l) ?? 0)
      supplierMap.set(l.supplier.id, { id: l.supplier.id, name: l.supplier.business_name, miles })
    }

    const offers: PlaceOffer[] = []
    for (const l of [...inCity, ...nearby]) {
      const from = lowestPrice([l.item])
      if (!from) continue
      offers.push({
        supplierId: l.supplier.id,
        supplierName: l.supplier.business_name,
        hayType: l.item.product_name,
        price: from.price,
        unit: from.unit,
      })
    }

    summaries[place.slug] = {
      slug: place.slug,
      city: place.city,
      state: place.state,
      label,
      center,
      sentence: describe(label, inCity, nearbySupplierIds.size, inCitySupplierIds.size),
      supplierCount: inCitySupplierIds.size,
      nearbySupplierCount: nearbySupplierIds.size,
      hayTypes,
      suppliers: [...supplierMap.values()],
      nearbyPlaces: [],
      offers,
      indexable: inCity.length + nearby.length > 0,
    }
  }

  for (const summary of Object.values(summaries)) {
    if (!summary.center) continue
    summary.nearbyPlaces = Object.values(summaries)
      .filter((other) => other.slug !== summary.slug && other.indexable && other.center)
      .map((other) => ({ slug: other.slug, label: other.label, miles: Math.round(milesBetween(summary.center!, other.center!)) }))
      .filter((other) => other.miles <= NEARBY_MILES)
      .sort((a, b) => a.miles - b.miles)
  }

  const slugByCity: Record<string, string> = {}
  for (const place of places) slugByCity[place.city] ??= place.slug

  return { summaries, slugByCity }
})

export async function getPlaceDirectorySafe(): Promise<PlaceDirectory> {
  try {
    return await getPlaceDirectory()
  } catch (error) {
    console.error("Places: failed to load city pages", error)
    return { summaries: {}, slugByCity: {} }
  }
}

import { cache } from "react"
import { createPublicClient } from "@/lib/supabase/public"
import { HAY_TYPES } from "@/lib/hay-types"
import { hayTypeSlug } from "@/lib/site"

export type PricingOption = { unit: string; price: number }

export type PublicInventoryItem = {
  id: string
  product_name: string
  description: string | null
  quantity: number | null
  stock_unit: string | null
  selling_unit: string | null
  price_per_unit: number | null
  pricing_options: PricingOption[] | null
  updated_at: string | null
}

export type PublicLocation = {
  id: string
  name: string | null
  address: string | null
  city: string | null
  state: string | null
  zip_code: string | null
  latitude: number | null
  longitude: number | null
  offers_squeeze: boolean | null
  offers_transport: boolean | null
  delivery_available: boolean | null
  updated_at: string | null
  inventory: PublicInventoryItem[]
}

export type PublicSupplier = {
  id: string
  business_name: string
  supplier_type: string | null
  description: string | null
  logo_url: string | null
  updated_at: string | null
  locations: PublicLocation[]
  /** Suppliers without a business name have no meaningful page title, so they stay out of search. */
  indexable: boolean
}

export type HayListing = {
  supplier: PublicSupplier
  location: PublicLocation
  item: PublicInventoryItem
}

// Public-safe columns only: contact details (email, phone) and owner IDs are never selected.
const SUPPLIER_COLUMNS = `
  id, business_name, supplier_type, description, logo_url, updated_at,
  locations (
    id, name, address, city, state, zip_code, latitude, longitude, offers_squeeze, offers_transport, delivery_available, updated_at,
    inventory ( id, product_name, description, quantity, stock_unit, selling_unit, price_per_unit, pricing_options, updated_at )
  )
`

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Internal test accounts stay on the map but are kept off public, search-indexed pages.
const TEST_SUPPLIER_PATTERN = /\b(test|trial)\b/i

function isTestSupplier(name: string) {
  return TEST_SUPPLIER_PATTERN.test(name)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toPublicSupplier(raw: any): PublicSupplier | null {
  const locations: PublicLocation[] = (raw.locations ?? [])
    .filter((l: PublicLocation) => (l.inventory ?? []).length > 0)
    .map((l: PublicLocation) => ({ ...l, name: l.name?.trim() || null }))
  if (locations.length === 0) return null

  const name = String(raw.business_name ?? "").trim()
  if (isTestSupplier(name)) return null
  return {
    id: raw.id,
    business_name: name,
    supplier_type: raw.supplier_type,
    description: raw.description?.trim() || null,
    logo_url: raw.logo_url || null,
    updated_at: raw.updated_at,
    locations,
    indexable: name.length > 0,
  }
}

export const getPublicSuppliers = cache(async (): Promise<PublicSupplier[]> => {
  const { data, error } = await createPublicClient()
    .from("suppliers")
    .select(SUPPLIER_COLUMNS)
    .eq("visible_to_buyers", true)
    .order("business_name")
  if (error) throw error
  return (data ?? []).map(toPublicSupplier).filter((s): s is PublicSupplier => s !== null)
})

export const getPublicSupplier = cache(async (id: string): Promise<PublicSupplier | null> => {
  if (!UUID_PATTERN.test(id)) return null
  const { data, error } = await createPublicClient()
    .from("suppliers")
    .select(SUPPLIER_COLUMNS)
    .eq("id", id)
    .eq("visible_to_buyers", true)
    .maybeSingle()
  if (error) throw error
  return data ? toPublicSupplier(data) : null
})

export const HAY_CATEGORIES = HAY_TYPES.filter((t) => t !== "Other").map((name) => ({
  name,
  slug: hayTypeSlug(name),
}))

export function getHayCategory(slug: string) {
  return HAY_CATEGORIES.find((c) => c.slug === slug) ?? null
}

export function getHayCategoryByName(name: string) {
  return HAY_CATEGORIES.find((c) => c.name === name) ?? null
}

export const getListingsByHayType = cache(async (): Promise<Map<string, HayListing[]>> => {
  const suppliers = (await getPublicSuppliers()).filter((s) => s.indexable)
  const byType = new Map<string, HayListing[]>()
  for (const supplier of suppliers) {
    for (const location of supplier.locations) {
      for (const item of location.inventory) {
        const category = getHayCategoryByName(item.product_name)
        if (!category) continue
        const list = byType.get(category.slug) ?? []
        list.push({ supplier, location, item })
        byType.set(category.slug, list)
      }
    }
  }
  return byType
})

export function getPriceOptions(item: PublicInventoryItem): PricingOption[] {
  const options = Array.isArray(item.pricing_options)
    ? item.pricing_options.filter((o) => o && o.unit && Number(o.price) > 0)
    : []
  if (options.length > 0) return options.map((o) => ({ unit: o.unit, price: Number(o.price) }))
  if (item.selling_unit && Number(item.price_per_unit) > 0) {
    return [{ unit: item.selling_unit, price: Number(item.price_per_unit) }]
  }
  return []
}

export function lowestPrice(items: PublicInventoryItem[]): PricingOption | null {
  return items
    .flatMap(getPriceOptions)
    .reduce<PricingOption | null>((low, option) => (!low || option.price < low.price ? option : low), null)
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value)
}

export function formatPlace(location: Pick<PublicLocation, "city" | "state">) {
  return [location.city?.trim(), location.state?.trim()].filter(Boolean).join(", ")
}

export function supplierPlaces(supplier: PublicSupplier) {
  return Array.from(new Set(supplier.locations.map(formatPlace).filter(Boolean)))
}

export function supplierHayTypes(supplier: PublicSupplier) {
  return Array.from(new Set(supplier.locations.flatMap((l) => l.inventory.map((i) => i.product_name))))
}

export function supplierTypeLabel(type: string | null) {
  return type === "broker" ? "Hay broker" : "Hay grower"
}

export function supplierLastModified(supplier: PublicSupplier) {
  const times = [
    supplier.updated_at,
    ...supplier.locations.flatMap((l) => [l.updated_at, ...l.inventory.map((i) => i.updated_at)]),
  ]
    .filter((t): t is string => Boolean(t))
    .map((t) => new Date(t).getTime())
    .filter((t) => !Number.isNaN(t))
  return times.length ? new Date(Math.max(...times)) : undefined
}

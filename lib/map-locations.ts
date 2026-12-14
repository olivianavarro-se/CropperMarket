import { createClient } from "@/lib/supabase/server"
import type { LocationWithSupplier } from "@/lib/types"

// Named columns only. Contact details are added solely for signed-in visitors, so they never reach
// a logged-out browser (the "sign in to view contact info" lock is not just visual).
const SUPPLIER_PUBLIC_COLUMNS =
  "id, business_name, supplier_type, description, logo_url, visible_to_buyers, visible_to_brokers, delivery_available, payment_methods, pickup_hours"
const SUPPLIER_CONTACT_COLUMNS = "email, phone"

export async function getMapContext() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let userType: string | null = null
  let userSupplierId: string | null = null
  if (user) {
    const [{ data: profile }, { data: supplier }] = await Promise.all([
      supabase.from("profiles").select("account_type").eq("id", user.id).single(),
      supabase.from("suppliers").select("id").eq("user_id", user.id).maybeSingle(),
    ])
    userType = profile?.account_type || null
    userSupplierId = supplier?.id || null
  }

  const supplierColumns = user ? `${SUPPLIER_PUBLIC_COLUMNS}, ${SUPPLIER_CONTACT_COLUMNS}` : SUPPLIER_PUBLIC_COLUMNS
  const { data } = await supabase
    .from("locations")
    .select(`*, supplier:suppliers (${supplierColumns}), inventory (*)`)
    .order("product_name", { ascending: true, referencedTable: "inventory" })

  const locations = ((data ?? []) as unknown as LocationWithSupplier[]).filter((location) => {
    // Squeeze and transport are add-ons of a farm, so a location only appears once it lists hay.
    if (!location.inventory?.length || !location.supplier) return false
    if (userType === "buyer") return location.supplier.visible_to_buyers
    if (userType === "broker") return location.supplier.visible_to_brokers
    return true
  })

  return { locations, isAuthenticated: !!user, userId: user?.id ?? null, userSupplierId }
}

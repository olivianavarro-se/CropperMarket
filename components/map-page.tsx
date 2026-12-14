import { Header } from "@/components/header"
import { HomeMapView } from "@/components/home-map-view"
import { getMapContext } from "@/lib/map-locations"
import { getPlaceDirectorySafe } from "@/lib/places"

export async function MapPage({ initialCity }: { initialCity?: string }) {
  const [{ locations, isAuthenticated, userId, userSupplierId }, places] = await Promise.all([
    getMapContext(),
    getPlaceDirectorySafe(),
  ])

  return (
    <div className="fixed inset-x-0 top-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] flex flex-col overflow-hidden md:bottom-0">
      <Header />
      <main className="flex-1 relative overflow-hidden">
        <HomeMapView
          locations={locations}
          isAuthenticated={isAuthenticated}
          userId={userId}
          userSupplierId={userSupplierId}
          initialCity={initialCity}
          placeSummaries={places.summaries}
          placeSlugByCity={places.slugByCity}
        />
      </main>
    </div>
  )
}

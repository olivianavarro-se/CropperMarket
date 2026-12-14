import type { Metadata } from "next"
import { MapPage } from "@/components/map-page"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function Home() {
  return <MapPage />
}

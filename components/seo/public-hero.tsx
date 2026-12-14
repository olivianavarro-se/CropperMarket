import type React from "react"
import Image from "next/image"
import Link from "next/link"
import { Map, MapPin, Store, Wheat } from "lucide-react"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { cn } from "@/lib/utils"

export type MarketplaceSection = "suppliers" | "hay" | "locations" | null

const SECTIONS = [
  { id: "suppliers", label: "Suppliers", href: "/suppliers", icon: Store },
  { id: "hay", label: "Hay types", href: "/hay", icon: Wheat },
  { id: "locations", label: "Locations", href: "/hay-for-sale", icon: MapPin },
  { id: "map", label: "Map", href: "/", icon: Map },
] as const

export function MarketplaceTabs({ active }: { active: MarketplaceSection }) {
  return (
    <nav aria-label="Marketplace sections">
      <ul className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label, href, icon: Icon }) => {
          const isActive = id === active
          return (
            <li key={id}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hay-gold",
                  isActive
                    ? "bg-hay-bg text-hay-dark shadow-sm"
                    : "bg-hay-bg/10 text-hay-bg ring-1 ring-inset ring-hay-bg/30 backdrop-blur-sm hover:bg-hay-bg/20",
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function PublicHero({
  title,
  description,
  breadcrumbs,
  active,
  children,
}: {
  title: string
  description?: React.ReactNode
  breadcrumbs: { name: string; path: string }[]
  active: MarketplaceSection
  children?: React.ReactNode
}) {
  return (
    <section className="relative isolate overflow-hidden bg-hay-dark">
      <Image
        src="/images/hay-field-hero.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-[center_65%]"
      />
      <div className="absolute inset-0 -z-10 bg-hay-dark/70" aria-hidden="true" />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10 md:py-14">
        <Breadcrumbs items={breadcrumbs} tone="light" />
        <div className="flex flex-col gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-hay-bg text-balance md:text-4xl">{title}</h1>
          {description ? (
            <p className="max-w-2xl leading-relaxed text-hay-bg/85 text-pretty">{description}</p>
          ) : null}
          {children}
        </div>
        <MarketplaceTabs active={active} />
      </div>
    </section>
  )
}

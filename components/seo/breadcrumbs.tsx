import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { JsonLd, breadcrumbJsonLd } from "@/components/seo/json-ld"
import { cn } from "@/lib/utils"

export function Breadcrumbs({
  items,
  tone = "default",
}: {
  items: { name: string; path: string }[]
  tone?: "default" | "light"
}) {
  const light = tone === "light"
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Breadcrumb">
        <ol className={cn("flex flex-wrap items-center gap-1 text-sm", light ? "text-hay-bg/75" : "text-hay-medium")}>
          {items.map((item, index) => {
            const isLast = index === items.length - 1
            return (
              <li key={item.path} className="flex items-center gap-1">
                {isLast ? (
                  <span aria-current="page" className={cn("font-medium", light ? "text-hay-bg" : "text-hay-dark")}>
                    {item.name}
                  </span>
                ) : (
                  <>
                    <Link
                      href={item.path}
                      className={cn(
                        "hover:underline underline-offset-4",
                        light ? "hover:text-hay-bg" : "hover:text-hay-dark",
                      )}
                    >
                      {item.name}
                    </Link>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}

import Link from "next/link"
import { getSellingUnitLabel, getStockUnitLabel } from "@/lib/unit-labels"
import {
  formatPrice,
  getHayCategoryByName,
  getPriceOptions,
  type PublicInventoryItem,
} from "@/lib/public-listings"

export function InventoryList({ items }: { items: PublicInventoryItem[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => {
        const category = getHayCategoryByName(item.product_name)
        const prices = getPriceOptions(item)
        return (
          <li
            key={item.id}
            className="flex items-start justify-between gap-4 rounded-xl border border-hay-border bg-card p-4"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="font-medium text-hay-dark">
                {category ? (
                  <Link href={`/hay/${category.slug}`} className="hover:underline underline-offset-4">
                    {item.product_name}
                  </Link>
                ) : (
                  item.product_name
                )}
              </h3>
              {item.description ? (
                <p className="text-sm leading-relaxed text-hay-medium text-pretty">{item.description}</p>
              ) : null}
              {item.quantity && item.stock_unit ? (
                <p className="text-sm text-hay-medium">
                  {item.quantity} {getStockUnitLabel(item.stock_unit)} in stock
                </p>
              ) : null}
            </div>
            {prices.length > 0 ? (
              <dl className="flex shrink-0 flex-col items-end gap-1 text-right">
                {prices.map((p) => (
                  <div key={p.unit} className="flex flex-col items-end">
                    <dt className="sr-only">Price {getSellingUnitLabel(p.unit)}</dt>
                    <dd className="text-lg font-semibold text-hay-dark">{formatPrice(p.price)}</dd>
                    <dd className="text-xs text-hay-medium">{getSellingUnitLabel(p.unit)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

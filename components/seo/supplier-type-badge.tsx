import { Badge } from "@/components/ui/badge"

export function SupplierTypeBadge({ type }: { type: string | null }) {
  const isBroker = type === "broker"
  return (
    <Badge
      variant="outline"
      className={
        isBroker
          ? "bg-broker-bg border-broker-border text-broker"
          : "bg-grower-bg border-grower-border text-grower"
      }
    >
      {isBroker ? "Broker" : "Grower"}
    </Badge>
  )
}

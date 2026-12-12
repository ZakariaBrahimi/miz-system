import { MoneySummary } from "@/registry/miz/ui/money-summary"

export default function MoneySummaryExample() {
  return (
    <MoneySummary
      className="w-full max-w-sm"
      rows={[
        { label: "Amount", value: 7500 },
        { label: "Fee", value: 0, fee: true },
      ]}
      total={{ label: "Total", value: 7500 }}
    />
  )
}

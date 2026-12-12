import * as React from "react"

import { formatDZD } from "@/registry/miz/lib/format-dzd"
import { cn } from "@/lib/utils"

/*
 * "What you'll pay" card shown before any payment:
 *   Top-up amount   7,560.00 DZD
 *   Card fee                Free
 *   ─────────────────────────────
 *   You pay         7,560.00 DZD
 * Numbers are formatted with formatDZD. A fee of 0 shows "Free" in green.
 */

interface MoneySummaryRow {
  label: React.ReactNode
  /** A number is formatted as DZD; a string or node is shown as is. */
  value: number | React.ReactNode
  /** Treat this row as a fee: 0 renders as "Free". */
  fee?: boolean
}

interface MoneySummaryProps extends React.ComponentProps<"div"> {
  rows: MoneySummaryRow[]
  total: { label: React.ReactNode; value: number | React.ReactNode }
}

function renderValue(row: MoneySummaryRow) {
  if (row.fee && row.value === 0) return <span className="font-medium text-success">Free</span>
  return typeof row.value === "number" ? formatDZD(row.value) : row.value
}

function MoneySummary({ rows, total, className, ...props }: MoneySummaryProps) {
  return (
    <div data-slot="money-summary" className={cn("rounded-2xl border bg-card p-4 text-sm", className)} {...props}>
      <dl className="flex flex-col gap-2.5">
        {rows.map((row, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium text-card-foreground tabular-nums">{renderValue(row)}</dd>
          </div>
        ))}
      </dl>
      <div className="my-3 h-px bg-border" />
      <div className="flex items-center justify-between gap-4 text-base font-semibold">
        <span className="text-card-foreground">{total.label}</span>
        <span className="text-primary tabular-nums">
          {typeof total.value === "number" ? formatDZD(total.value) : total.value}
        </span>
      </div>
    </div>
  )
}

export { MoneySummary }
export type { MoneySummaryProps, MoneySummaryRow }

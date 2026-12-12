"use client"

import * as React from "react"
import { Check, CircleCheck, CircleX, Clock, Copy } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatDZD } from "@/registry/miz/lib/format-dzd"

/*
 * Receipt after a payment: status, headline, details, fee and total, then actions.
 *   [✓] Balance topped up
 *       7,560.00 DZD added from Edahabia •••• 2378
 *       New balance: 20,560.00 DZD
 *   Date & time      12 Dec 2026, 08:06
 *   Operation ID     9234878… [copy]
 *   Amount           7,560.00 DZD
 *   Fee              Free
 *   Total            7,560.00 DZD
 * Put buttons (Done, Download, Share) in `children`.
 */

type ReceiptStatus = "success" | "failed" | "pending"

interface ReceiptRow {
  label: React.ReactNode
  value: React.ReactNode
  /** Adds a copy button (e.g. operation ID). Pass the text to copy. */
  copy?: string
}

interface TransactionReceiptProps extends Omit<React.ComponentProps<"div">, "title"> {
  status: ReceiptStatus
  title: React.ReactNode
  subtitle?: React.ReactNode
  rows: ReceiptRow[]
  amount: number
  fee?: number
  /** Defaults to amount + fee. */
  total?: number
}

const statusStyle: Record<ReceiptStatus, { icon: React.ElementType; cls: string; label: string }> = {
  success: { icon: CircleCheck, cls: "bg-success/12 text-success", label: "Successful" },
  failed: { icon: CircleX, cls: "bg-destructive/10 text-destructive", label: "Failed" },
  pending: { icon: Clock, cls: "bg-warning text-warning-foreground", label: "Pending" },
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <button
      type="button"
      aria-label={copied ? "Copied" : "Copy"}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          /* clipboard blocked: nothing to do */
        }
      }}
      className="rounded p-0.5 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40"
    >
      {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
    </button>
  )
}

function TransactionReceipt({
  status,
  title,
  subtitle,
  rows,
  amount,
  fee = 0,
  total,
  className,
  children,
  ...props
}: TransactionReceiptProps) {
  const s = statusStyle[status]
  const Icon = s.icon
  return (
    <div data-slot="transaction-receipt" className={cn("flex flex-col gap-5 rounded-2xl border bg-card p-5", className)} {...props}>
      <div className="flex flex-col items-center gap-3 text-center">
        <span className={cn("flex size-14 items-center justify-center rounded-full", s.cls)}>
          <Icon className="size-7" aria-hidden />
        </span>
        <span className="sr-only">{s.label}.</span>
        <h2 className="text-xl font-semibold text-card-foreground">{title}</h2>
        {subtitle && <div className="text-sm text-muted-foreground">{subtitle}</div>}
      </div>

      <div className="h-px bg-border" />

      <dl className="flex flex-col gap-3 text-sm">
        {rows.map((row, i) => (
          <div key={i} className="flex items-start justify-between gap-4">
            <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
            <dd className="flex min-w-0 items-center gap-1.5 text-right font-medium text-card-foreground">
              <span className="truncate">{row.value}</span>
              {row.copy && <CopyButton text={row.copy} />}
            </dd>
          </div>
        ))}
      </dl>

      <div className="h-px border-t border-dashed" />

      <dl className="flex flex-col gap-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Amount</dt>
          <dd className="font-medium tabular-nums">{formatDZD(amount)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Fee</dt>
          <dd className="font-medium tabular-nums">{fee === 0 ? <span className="text-success">Free</span> : formatDZD(fee)}</dd>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-secondary px-3 py-2.5 text-base">
          <dt className="font-semibold text-secondary-foreground">Total</dt>
          <dd className="font-semibold text-primary tabular-nums">{formatDZD(total ?? amount + fee)}</dd>
        </div>
      </dl>

      {children && <div className="flex flex-col gap-2">{children}</div>}
    </div>
  )
}

export { TransactionReceipt }
export type { TransactionReceiptProps, ReceiptRow, ReceiptStatus }

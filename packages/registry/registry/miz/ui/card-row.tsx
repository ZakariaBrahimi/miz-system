"use client"

import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * One saved card: small card art, "Edahabia •••• 2378", bank name, optional badge.
 * - Pass `action` for a trailing element (e.g. a "Change" button) on the amount screen.
 * - Pass `onSelect` to make the whole row tappable, with a radio-style check when `selected`
 *   (the "Change card" sheet).
 * Card numbers are always masked: only `last4` is accepted.
 */

type CardBrand = "edahabia" | "cib" | "other"

const brandArt: Record<CardBrand, string> = {
  edahabia: "bg-gradient-to-br from-[#E2B93B] to-[#B98B12]",
  cib: "bg-gradient-to-br from-[#2F769D] to-[#183B4E]",
  other: "bg-gradient-to-br from-[#94A3B8] to-[#475569]",
}

const brandName: Record<CardBrand, string> = { edahabia: "Edahabia", cib: "CIB", other: "Card" }

interface CardRowProps {
  brand: CardBrand
  /** Last 4 digits only. */
  last4: string
  /** Bank or issuer, e.g. "Algérie Poste". */
  bank?: React.ReactNode
  /** Small pill after the bank, e.g. <Badge variant="secondary">Default</Badge>. */
  badge?: React.ReactNode
  /** Trailing element, e.g. <Button variant="link">Change</Button>. */
  action?: React.ReactNode
  /** Makes the row a button; shows a check when `selected`. */
  onSelect?: () => void
  selected?: boolean
  disabled?: boolean
  className?: string
}

function CardArt({ brand }: { brand: CardBrand }) {
  return (
    <span aria-hidden className={cn("relative flex h-7 w-10 shrink-0 rounded-[5px] shadow-xs", brandArt[brand])}>
      <span className="absolute top-2 left-1.5 h-2 w-2.5 rounded-[2px] bg-white/60" />
    </span>
  )
}

function CardRow({ brand, last4, bank, badge, action, onSelect, selected, disabled, className }: CardRowProps) {
  const body = (
    <>
      <CardArt brand={brand} />
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate text-sm font-medium text-foreground">
          {brandName[brand]} <span className="tracking-wider">••••</span> {last4}
        </span>
        {(bank || badge) && (
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            {bank && <span className="truncate">{bank}</span>}
            {badge}
          </span>
        )}
      </span>
      {onSelect && (
        <span
          aria-hidden
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
            selected ? "border-primary bg-primary text-primary-foreground" : "border-input"
          )}
        >
          {selected && <Check className="size-3" strokeWidth={3} />}
        </span>
      )}
      {action}
    </>
  )

  const base = cn(
    "flex w-full items-center gap-3 rounded-lg border bg-accent/60 px-3 py-2.5 transition-[border-color,background-color,box-shadow]",
    selected && "border-primary bg-primary/5",
    className
  )

  if (onSelect) {
    return (
      <button
        type="button"
        data-slot="card-row"
        role="radio"
        aria-checked={Boolean(selected)}
        disabled={disabled}
        onClick={onSelect}
        className={cn(base, "outline-none hover:border-primary/50 focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-50")}
      >
        {body}
      </button>
    )
  }
  return (
    <div data-slot="card-row" className={base}>
      {body}
    </div>
  )
}

export { CardRow, CardArt }
export type { CardRowProps, CardBrand }

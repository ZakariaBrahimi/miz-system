"use client"

import * as React from "react"
import { ArrowLeft, CreditCard } from "lucide-react"

import { formatDZD } from "@/registry/miz/lib/format-dzd"
import { AmountInput } from "@/registry/miz/ui/amount-input"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"
import { MoneySummary } from "@/registry/miz/ui/money-summary"
import type { SavedCard } from "@/registry/miz/components/change-card-sheet"

/*
 * Block: Top up · Enter amount (07.01 / 07.01b).
 * Amount, the card you pay with (or an empty state), fee + total, terms line, and a button
 * that states the amount. Card top-ups are free by default (`fee={0}`).
 */

export interface TopupAmountProps {
  balance: number
  card?: SavedCard
  min?: number
  max?: number
  fee?: number
  presets?: number[]
  defaultAmount?: number | null
  onBack?: () => void
  onChangeCard: () => void
  onAddCard: () => void
  onSubmit: (amount: number) => void
  submitting?: boolean
  termsHref?: string
}

export function TopupAmount({
  balance,
  card,
  min = 500,
  max = 100000,
  fee = 0,
  presets,
  defaultAmount = null,
  onBack,
  onChangeCard,
  onAddCard,
  onSubmit,
  submitting,
  termsHref = "#",
}: TopupAmountProps) {
  const [amount, setAmount] = React.useState<number | null>(defaultAmount)
  const valid = amount !== null && amount >= min && amount <= max
  const total = (amount ?? 0) + fee

  return (
    <div className="flex min-h-full flex-col gap-4">
      <header className="flex items-center gap-3 text-sm font-medium">
        {onBack && (
          <button type="button" aria-label="Back" onClick={onBack} className="-m-1 rounded-full p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <ArrowLeft className="size-5" />
          </button>
        )}
        Top up
      </header>

      <AmountInput value={amount} onValueChange={setAmount} min={min} max={max} presets={presets} balance={balance} label="Amount to add" autoFocus />

      <section className="flex flex-col gap-3 rounded-2xl border p-4">
        <h2 className="text-sm font-medium">Pay with</h2>
        {card ? (
          <CardRow
            brand={card.brand}
            last4={card.last4}
            bank={card.bank}
            action={
              <Button variant="link" size="sm" onClick={onChangeCard}>
                Change
              </Button>
            }
          />
        ) : (
          <div className="flex items-center gap-3 rounded-lg border border-dashed px-3 py-3">
            <CreditCard className="size-5 text-muted-foreground" />
            <div className="flex-1">
              <p className="text-sm font-medium">No card saved yet</p>
              <p className="text-xs text-muted-foreground">Add a CIB or Edahabia card once. We keep it for next time.</p>
            </div>
          </div>
        )}
      </section>

      {card && (
        <MoneySummary
          rows={[
            { label: "Top-up amount", value: amount ?? 0 },
            { label: "Card fee", value: fee, fee: true },
          ]}
          total={{ label: "You pay", value: total }}
        />
      )}

      <p className="text-xs text-muted-foreground">
        By continuing you agree to the{" "}
        <a href={termsHref} className="font-medium text-primary underline-offset-4 hover:underline">
          Terms &amp; Conditions
        </a>
        .
      </p>

      <div className="mt-auto pt-2">
        {card ? (
          <Button size="lg" block disabled={!valid} loading={submitting} onClick={() => amount !== null && onSubmit(amount)}>
            Top up {formatDZD(total)}
          </Button>
        ) : (
          <Button size="lg" block onClick={onAddCard}>
            Add a card to continue
          </Button>
        )}
      </div>
    </div>
  )
}

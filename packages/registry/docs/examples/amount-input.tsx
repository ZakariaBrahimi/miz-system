"use client"

import * as React from "react"

import { AmountInput } from "@/registry/miz/ui/amount-input"

export default function AmountInputExample() {
  const [amount, setAmount] = React.useState<number | null>(null)
  return (
    <div className="w-full max-w-sm">
      <AmountInput value={amount} onValueChange={setAmount} min={500} max={100000} balance={13000} />
    </div>
  )
}

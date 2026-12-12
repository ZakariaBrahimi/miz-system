"use client"

import * as React from "react"

import { ChangeCardSheet, type SavedCard } from "@/registry/miz/components/change-card-sheet"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"

const cards: SavedCard[] = [
  { id: "c1", brand: "edahabia", last4: "2378", bank: "Algérie Poste", isDefault: true },
  { id: "c2", brand: "cib", last4: "4410", bank: "BNA" },
]

export default function ChangeCardSheetExample() {
  const [open, setOpen] = React.useState(false)
  const [selectedId, setSelectedId] = React.useState("c1")
  const card = cards.find((c) => c.id === selectedId)!
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-lg font-semibold">Pay with</h1>
      <CardRow
        brand={card.brand}
        last4={card.last4}
        bank={card.bank}
        action={
          <Button variant="link" onClick={() => setOpen(true)}>
            Change
          </Button>
        }
      />
      <ChangeCardSheet
        open={open}
        onOpenChange={setOpen}
        cards={cards}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onAddCard={() => setOpen(false)}
      />
    </div>
  )
}

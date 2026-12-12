"use client"

import * as React from "react"
import { Plus } from "lucide-react"

import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { CardRow, type CardBrand } from "@/registry/miz/ui/card-row"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/registry/miz/ui/sheet"

/*
 * Block: "Choose your top-up source" bottom sheet (Top up 07.02).
 * Tapping a card selects it and closes the sheet. "Add a new card" hands off to the add-card form.
 */

export interface SavedCard {
  id: string
  brand: CardBrand
  /** Last 4 digits only. */
  last4: string
  bank?: string
  isDefault?: boolean
}

export interface ChangeCardSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  cards: SavedCard[]
  selectedId?: string
  onSelect: (id: string) => void
  onAddCard: () => void
}

export function ChangeCardSheet({ open, onOpenChange, cards, selectedId, onSelect, onAddCard }: ChangeCardSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Choose a card</SheetTitle>
          <SheetDescription>The card you top up from. You can change it any time.</SheetDescription>
        </SheetHeader>
        <div role="radiogroup" aria-label="Saved cards" className="flex flex-col gap-2">
          {cards.map((card) => (
            <CardRow
              key={card.id}
              brand={card.brand}
              last4={card.last4}
              bank={card.bank}
              badge={card.isDefault ? <Badge variant="secondary">Default</Badge> : undefined}
              selected={card.id === selectedId}
              onSelect={() => {
                onSelect(card.id)
                onOpenChange(false)
              }}
            />
          ))}
        </div>
        <SheetFooter>
          <Button variant="outline" size="lg" block onClick={onAddCard}>
            <Plus /> Add a new card
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

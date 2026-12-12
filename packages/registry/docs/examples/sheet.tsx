"use client"

import * as React from "react"

import { Button } from "@/registry/miz/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/registry/miz/ui/sheet"

export default function SheetExample() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open sheet</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Remove this card?</SheetTitle>
            <SheetDescription>You can add it again at any time.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <Button variant="destructive" size="lg" block onClick={() => setOpen(false)}>
              Remove card
            </Button>
            <Button variant="ghost" size="lg" block onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}

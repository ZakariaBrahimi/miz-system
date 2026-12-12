"use client"

import * as React from "react"

import { Button } from "@/registry/miz/ui/button"
import { StatusSheet } from "@/registry/miz/ui/status-sheet"

export default function StatusSheetExample() {
  const [open, setOpen] = React.useState<"success" | "error" | null>(null)
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Button variant="outline" onClick={() => setOpen("success")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => setOpen("error")}>
        Failure
      </Button>
      <StatusSheet
        open={open === "success"}
        onOpenChange={() => setOpen(null)}
        status="success"
        title="Card added"
        description="Edahabia •••• 2378 is ready to use."
        primaryAction={{ label: "Done", onClick: () => setOpen(null) }}
      />
      <StatusSheet
        open={open === "error"}
        onOpenChange={() => setOpen(null)}
        status="error"
        title="Top up failed"
        description="Not enough funds on this card. No money was taken from your card."
        primaryAction={{ label: "Try again", onClick: () => setOpen(null) }}
        secondaryAction={{ label: "Use another card", onClick: () => setOpen(null) }}
      />
    </div>
  )
}

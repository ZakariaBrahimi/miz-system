"use client"

import * as React from "react"

import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"

export default function CardRowExample() {
  const [selected, setSelected] = React.useState("c1")
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-muted-foreground">With an action</p>
        <CardRow brand="edahabia" last4="2378" bank="Algérie Poste" action={<Button variant="link">Change</Button>} />
      </div>
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Cards">
        <p className="text-sm font-medium text-muted-foreground">Selectable</p>
        <CardRow
          brand="edahabia"
          last4="2378"
          bank="Algérie Poste"
          badge={<Badge variant="secondary">Default</Badge>}
          selected={selected === "c1"}
          onSelect={() => setSelected("c1")}
        />
        <CardRow brand="cib" last4="4410" bank="BNA" selected={selected === "c2"} onSelect={() => setSelected("c2")} />
      </div>
    </div>
  )
}

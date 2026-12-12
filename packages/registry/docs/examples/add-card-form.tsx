"use client"

import { AddCardForm } from "@/registry/miz/components/add-card-form"

const banks = [
  { value: "ap", label: "Algérie Poste (Edahabia)" },
  { value: "bna", label: "BNA" },
  { value: "cpa", label: "CPA" },
]

export default function AddCardFormExample() {
  return (
    <AddCardForm
      banks={banks}
      onBack={() => history.back()}
      onSubmit={async (values) => {
        // Send values to your server, which saves the card with SATIM.
        await new Promise((r) => setTimeout(r, 800))
        alert(`Card ending ${values.number.slice(-4)} added`)
      }}
    />
  )
}

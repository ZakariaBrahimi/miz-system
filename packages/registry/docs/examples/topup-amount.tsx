"use client"

import { TopupAmount } from "@/registry/miz/components/topup-amount"

export default function TopupAmountExample() {
  return (
    <TopupAmount
      balance={13000}
      card={{ id: "c1", brand: "edahabia", last4: "2378", bank: "Algérie Poste", isDefault: true }}
      onBack={() => history.back()}
      onChangeCard={() => {}}
      onAddCard={() => {}}
      onSubmit={(amount) => alert(`Top up ${amount}`)}
    />
  )
}

"use client"

import { TopupFlow } from "@/registry/miz/components/topup-flow"

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

// A fake backend so you can try every path. Replace each function with your API call.
// SMS code 000000 = wrong code, 111111 = card declined, any other code = success.
export default function TopupFlowExample() {
  return (
    <TopupFlow
      balance={13000}
      cards={[
        { id: "c1", brand: "edahabia", last4: "2378", bank: "Algérie Poste", isDefault: true },
        { id: "c2", brand: "cib", last4: "4410", bank: "BNA" },
      ]}
      banks={[
        { value: "ap", label: "Algérie Poste (Edahabia)" },
        { value: "bna", label: "BNA" },
        { value: "cpa", label: "CPA" },
      ]}
      onPay={async () => {
        await wait(500)
        return { maskedPhone: "+213 •• •• •• 47" }
      }}
      onVerify={async (code) => {
        await wait(1200)
        if (code === "000000") return { status: "wrong-code" }
        if (code === "111111")
          return { status: "failed", reason: "Not enough funds on this card. No money was taken from your card." }
        return { status: "success", newBalance: 20500, operationId: "TU-9234878792734927", date: "12 Dec 2026, 08:06" }
      }}
      onResendCode={() => wait(300)}
      onAddCard={async (card) => {
        await wait(500)
        return { id: crypto.randomUUID(), brand: card.number.startsWith("6280") ? "edahabia" : "cib", last4: card.number.slice(-4) }
      }}
      onDone={() => location.reload()}
    />
  )
}

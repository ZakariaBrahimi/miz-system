"use client"

import { SendMoneyReview } from "@/registry/miz/components/send-money-review"

// PIN 1234 succeeds in this example. Throw an Error from onSend to show its message.
export default function SendMoneyReviewExample() {
  return (
    <SendMoneyReview
      recipient={{ name: "Amina Benali", phone: "+213 •• •• •• 12" }}
      amount={15000}
      purpose="Family support"
      balance={20500}
      onBack={() => history.back()}
      onEdit={() => {}}
      onBiometric={() => {}}
      onSend={async (pin) => {
        await new Promise((r) => setTimeout(r, 600))
        if (pin !== "1234") throw new Error("Wrong PIN. 2 attempts left.")
        alert("Money sent")
      }}
    />
  )
}

import { Button } from "@/registry/miz/ui/button"
import { TransactionReceipt } from "@/registry/miz/ui/transaction-receipt"

export default function TransactionReceiptExample() {
  return (
    <TransactionReceipt
      className="w-full max-w-sm"
      status="success"
      title="Top up successful"
      subtitle="New balance 20,500.00 DZD"
      rows={[
        { label: "Card", value: "Edahabia •••• 2378" },
        { label: "Date", value: "12 Dec 2026, 08:06" },
        { label: "Operation ID", value: "TU-9234878792734927", copy: "TU-9234878792734927" },
      ]}
      amount={7500}
      fee={0}
    >
      <Button size="lg" block>
        Done
      </Button>
    </TransactionReceipt>
  )
}

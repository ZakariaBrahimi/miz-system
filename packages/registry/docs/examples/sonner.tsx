"use client"

import { Button } from "@/registry/miz/ui/button"
import { Toaster, toast } from "@/registry/miz/ui/sonner"

// Put <Toaster /> once in your root layout. It is here only so the example works on its own.
export default function SonnerExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Toaster />
      <Button variant="outline" onClick={() => toast.success("Card saved")}>
        Success
      </Button>
      <Button variant="outline" onClick={() => toast.error("Payment failed", { description: "No money was taken." })}>
        Error
      </Button>
      <Button variant="outline" onClick={() => toast("Copied")}>
        Plain
      </Button>
    </div>
  )
}

"use client"

import * as React from "react"

import { PinPad } from "@/registry/miz/ui/pin-pad"

// 1234 is the right PIN in this example.
export default function PinPadExample() {
  const [pin, setPin] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [ok, setOk] = React.useState(false)
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <PinPad
        value={pin}
        onChange={(v) => {
          setPin(v)
          setError(undefined)
          setOk(false)
        }}
        onComplete={(v) => {
          if (v === "1234") setOk(true)
          else {
            setError("Wrong PIN. 2 attempts left.")
            setPin("")
          }
        }}
        error={error}
        onBiometric={() => setOk(true)}
      />
      {ok && <p className="text-sm text-success">PIN accepted.</p>}
    </div>
  )
}

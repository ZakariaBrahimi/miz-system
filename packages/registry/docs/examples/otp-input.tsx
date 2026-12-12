"use client"

import * as React from "react"

import { OtpInput } from "@/registry/miz/ui/otp-input"

// Try 000000 to see the error state.
export default function OtpInputExample() {
  const [code, setCode] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [done, setDone] = React.useState(false)
  return (
    <div className="flex flex-col items-center gap-3">
      <OtpInput
        value={code}
        onChange={(v) => {
          setCode(v)
          setError(undefined)
          setDone(false)
        }}
        onComplete={(v) => (v === "000000" ? setError("Wrong code. Check the SMS and try again.") : setDone(true))}
        error={error}
      />
      {done && <p className="text-sm text-success">Code sent for checking.</p>}
    </div>
  )
}

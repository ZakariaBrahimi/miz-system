"use client"

import * as React from "react"

import { OtpInput } from "@/registry/miz/ui/otp-input"

// A 4-digit secret code: digits show as dots.
export default function OtpInputMaskedExample() {
  const [pin, setPin] = React.useState("")
  return <OtpInput value={pin} onChange={setPin} length={4} masked aria-label="Card PIN" />
}

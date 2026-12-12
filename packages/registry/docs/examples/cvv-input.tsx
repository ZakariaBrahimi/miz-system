"use client"

import * as React from "react"

import { CvvInput } from "@/registry/miz/ui/cvv-input"

export default function CvvInputExample() {
  const [cvv, setCvv] = React.useState("")
  return (
    <div className="w-full max-w-sm">
      <CvvInput value={cvv} onChange={setCvv} />
    </div>
  )
}

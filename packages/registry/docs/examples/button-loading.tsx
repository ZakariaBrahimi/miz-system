"use client"

import * as React from "react"

import { Button } from "@/registry/miz/ui/button"

// The button keeps its width while loading, so the layout doesn't jump.
export default function ButtonLoadingExample() {
  const [loading, setLoading] = React.useState(false)
  return (
    <Button
      size="lg"
      loading={loading}
      onClick={() => {
        setLoading(true)
        setTimeout(() => setLoading(false), 1800)
      }}
    >
      Pay 7,500.00 DZD
    </Button>
  )
}

import { ArrowRight } from "lucide-react"

import { Button } from "@/registry/miz/ui/button"

export default function ButtonExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Button>Top up</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="success">Success</Button>
        <Button variant="destructive">Delete card</Button>
        <Button variant="link">Change</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm">Small</Button>
        <Button loading>Paying…</Button>
        <Button size="icon" aria-label="Continue">
          <ArrowRight />
        </Button>
      </div>
      <Button size="lg" block>
        Top up 7,500.00 DZD
      </Button>
    </div>
  )
}

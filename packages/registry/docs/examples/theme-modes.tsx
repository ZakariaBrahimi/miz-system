import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"
import { Input } from "@/registry/miz/ui/input"

function Sample() {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-background p-4 text-foreground">
      <div className="flex items-center justify-between">
        <p className="font-semibold">Pay with</p>
        <Badge variant="success">Verified</Badge>
      </div>
      <CardRow brand="edahabia" last4="2378" bank="Algérie Poste" />
      <Input placeholder="Amount" />
      <Button block>Top up</Button>
    </div>
  )
}

// The same components in light and dark. In your app, put class="dark" on <html>;
// the `light` wrapper only exists on this docs site for the side-by-side view.
export default function ThemeModesExample() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
      <div className="light">
        <Sample />
      </div>
      <div className="dark">
        <Sample />
      </div>
    </div>
  )
}

import { Switch } from "@/registry/miz/ui/switch"

export default function SwitchExample() {
  return (
    <label className="flex w-full max-w-sm items-center justify-between gap-4 rounded-xl border p-4 text-sm">
      <span className="flex flex-col">
        <span className="font-medium">Save this card</span>
        <span className="text-muted-foreground">Pay faster next time</span>
      </span>
      <Switch defaultChecked />
    </label>
  )
}

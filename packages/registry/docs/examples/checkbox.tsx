import { Checkbox } from "@/registry/miz/ui/checkbox"

export default function CheckboxExample() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <label className="flex items-center gap-3">
        <Checkbox defaultChecked />I accept the terms of use
      </label>
      <label className="flex items-center gap-3">
        <Checkbox checked="indeterminate" />
        Some transactions selected
      </label>
      <label className="flex items-center gap-3 text-muted-foreground">
        <Checkbox disabled />
        Not available
      </label>
    </div>
  )
}

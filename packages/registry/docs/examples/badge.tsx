import { Badge } from "@/registry/miz/ui/badge"

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Default card</Badge>
      <Badge variant="success">Successful</Badge>
      <Badge variant="warning">Pending</Badge>
      <Badge variant="destructive">Failed</Badge>
      <Badge variant="outline">Most used</Badge>
    </div>
  )
}

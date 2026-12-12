import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/miz/ui/card"

export default function CardExample() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Wallet balance</CardTitle>
        <CardDescription>Updated just now</CardDescription>
        <CardAction>
          <Badge variant="success">Active</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold tracking-tight">13,000.00 DZD</p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button block>Top up</Button>
        <Button variant="secondary" block>
          Send
        </Button>
      </CardFooter>
    </Card>
  )
}

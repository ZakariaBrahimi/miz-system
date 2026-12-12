import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/miz/ui/tabs"

export default function TabsExample() {
  return (
    <Tabs defaultValue="all" className="w-full max-w-sm">
      <TabsList>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="in">Money in</TabsTrigger>
        <TabsTrigger value="out">Money out</TabsTrigger>
      </TabsList>
      <TabsContent value="all" className="text-sm text-muted-foreground">All transactions this month.</TabsContent>
      <TabsContent value="in" className="text-sm text-muted-foreground">Top ups and money received.</TabsContent>
      <TabsContent value="out" className="text-sm text-muted-foreground">Payments and money sent.</TabsContent>
    </Tabs>
  )
}

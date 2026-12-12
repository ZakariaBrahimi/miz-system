import { docsHref, groups } from "@/docs/registry"
import { ComponentGrid } from "./component-grid"

/** Grid of every registry item, optionally one group ("Base components", "Payment components", "Blocks"). */
export function ComponentIndex({ group }: { group?: string }) {
  const list = groups
    .filter((g) => !group || g.title === group)
    .flatMap((g) =>
      g.items.map((i) => ({
        name: i.name,
        title: i.title,
        description: i.description,
        href: docsHref(i.name),
        tag: g.title.replace(" components", ""),
      }))
    )
  return <ComponentGrid items={list} />
}

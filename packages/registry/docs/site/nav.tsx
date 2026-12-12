import { groups } from "@/docs/registry"
import { NavLinks } from "./nav-links"

const sections = [
  { title: "Get started", items: [{ name: "", title: "Overview" }] },
  ...groups.map((g) => ({ title: g.title, items: g.items.map((i) => ({ name: i.name, title: i.title })) })),
]

export function Nav() {
  return (
    <>
      {/* Phone / tablet: a menu that folds open. */}
      <details className="group fixed right-4 bottom-4 z-50 lg:hidden">
        <summary className="flex h-11 cursor-pointer list-none items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow-lg">
          Menu
        </summary>
        <div className="absolute right-0 bottom-14 max-h-[70dvh] w-64 overflow-y-auto rounded-2xl border bg-popover p-3 shadow-xl">
          <NavLinks sections={sections} />
        </div>
      </details>
      {/* Desktop: sticky sidebar. */}
      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-56 shrink-0 overflow-y-auto py-8 lg:block">
        <NavLinks sections={sections} />
      </aside>
    </>
  )
}

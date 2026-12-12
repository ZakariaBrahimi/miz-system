// Reads registry.json (generated) and groups items for the docs navigation.
import registry from "../registry.json"

export type Item = {
  name: string
  type: string
  title: string
  description: string
  dependencies?: string[]
  registryDependencies?: string[]
  files?: { path: string; type: string }[]
}

export const items = registry.items as Item[]

// Keep in sync with next.config.ts (redirects from the old flat URLs).
const payments = new Set([
  "amount-input", "otp-input", "money-summary", "card-row", "pin-pad", "cvv-input",
  "status-sheet", "processing-steps", "transaction-receipt", "format-dzd",
])

export type Group = { title: string; items: Item[] }

export const groups: Group[] = [
  { title: "Base components", items: items.filter((i) => i.type === "registry:ui" && !payments.has(i.name)) },
  { title: "Payment components", items: items.filter((i) => payments.has(i.name)) },
  { title: "Blocks", items: items.filter((i) => i.type === "registry:block") },
]

/** Docs URL of a registry item. */
export function docsHref(name: string) {
  const item = getItem(name)
  if (!item) return "/docs"
  if (name === "miz-theme") return "/docs/theming"
  if (item.type === "registry:block") return `/docs/blocks/${name}`
  if (payments.has(name)) return `/docs/payments/${name}`
  return `/docs/components/${name}`
}

export const getItem = (name: string) => items.find((i) => i.name === name)

export const groupOf = (name: string) => groups.find((g) => g.items.some((i) => i.name === name))?.title ?? ""

// Where the CLI puts each file in the app (same rewrites as `shadcn add`).
export function installedPath(file: { path: string }) {
  return file.path
    .replace("registry/miz/ui/", "components/ui/")
    .replace("registry/miz/components/", "components/")
    .replace("registry/miz/lib/", "lib/")
}

// Example code is shown with the import paths an app will have.
export function appImports(source: string) {
  return source
    .replaceAll("@/registry/miz/ui/", "@/components/ui/")
    .replaceAll("@/registry/miz/components/", "@/components/")
    .replaceAll("@/registry/miz/lib/", "@/lib/")
}

import { readFileSync } from "node:fs"
import type { NextConfig } from "next"
import { createMDX } from "fumadocs-mdx/next"

// Old flat URLs (/docs/button) moved into sections (/docs/components/button).
const registry = JSON.parse(readFileSync(new URL("./registry.json", import.meta.url), "utf8")) as {
  items: { name: string; type: string }[]
}
const payments = new Set([
  "amount-input", "otp-input", "money-summary", "card-row", "pin-pad", "cvv-input",
  "status-sheet", "processing-steps", "transaction-receipt", "format-dzd",
])
function docsPath(item: { name: string; type: string }) {
  if (item.name === "miz-theme") return "/docs/theming"
  if (item.type === "registry:block") return `/docs/blocks/${item.name}`
  if (payments.has(item.name)) return `/docs/payments/${item.name}`
  return `/docs/components/${item.name}`
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async redirects() {
    return registry.items.map((i) => ({ source: `/docs/${i.name}`, destination: docsPath(i), permanent: true }))
  },
  async rewrites() {
    return [{ source: "/docs/:path*.md", destination: "/llms.mdx/docs/:path*.md" }]
  },
}

export default createMDX()(nextConfig)

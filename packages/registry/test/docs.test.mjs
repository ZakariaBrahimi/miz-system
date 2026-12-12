import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"

const registry = JSON.parse(readFileSync(new URL("../registry.json", import.meta.url), "utf8"))
const index = readFileSync(new URL("../docs/examples/index.ts", import.meta.url), "utf8")

// Every registry item gets a docs page, which needs an example file.
test("every registry item has a docs example", () => {
  for (const { name } of registry.items) {
    assert.ok(existsSync(new URL(`../docs/examples/${name}.tsx`, import.meta.url)), `docs/examples/${name}.tsx is missing`)
    assert.match(index, new RegExp(`"?${name}"?: `), `${name} is not listed in docs/examples/index.ts`)
  }
})

// Every registry item has a page in content/docs (the theme lives on /docs/theming).
test("every registry item has a docs page", () => {
  const payments = new Set(["amount-input", "otp-input", "money-summary", "card-row", "pin-pad", "cvv-input", "status-sheet", "processing-steps", "transaction-receipt", "format-dzd"])
  for (const { name, type } of registry.items) {
    const file =
      name === "miz-theme" ? "theming" : type === "registry:block" ? `blocks/${name}` : payments.has(name) ? `payments/${name}` : `components/${name}`
    assert.ok(existsSync(new URL(`../content/docs/${file}.mdx`, import.meta.url)), `content/docs/${file}.mdx is missing`)
  }
})

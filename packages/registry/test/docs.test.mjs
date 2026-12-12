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

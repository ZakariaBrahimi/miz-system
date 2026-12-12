import { test } from "node:test"
import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"

const dirs = ["ui", "components"].map((d) => new URL(`../registry/miz/${d}/`, import.meta.url))

// shadcn's CLI rewrites `asChild` on JSX elements to `render` when the app uses a Base UI style,
// which breaks our Radix-based components. Keep asChild out of JSX in registry source.
test("registry components do not pass asChild to JSX elements", () => {
  for (const dir of dirs)
    for (const file of readdirSync(dir)) {
      const src = readFileSync(new URL(file, dir), "utf8")
      assert.doesNotMatch(src, /<[A-Za-z][\w.]*[^>]*\sasChild[\s>=]/, `${file} passes asChild in JSX`)
    }
})

import { test } from "node:test"
import assert from "node:assert/strict"
import { formatDZD, formatAmountInput, parseAmount } from "../registry/miz/lib/format-dzd.ts"

test("formatDZD uses comma thousands and 2 decimals", () => {
  assert.equal(formatDZD(7560), "7,560.00 DZD")
  assert.equal(formatDZD(1050.5), "1,050.50 DZD")
  assert.equal(formatDZD(0), "0.00 DZD")
  assert.equal(formatDZD(13000, { currency: false }), "13,000.00")
  assert.equal(formatDZD(Number.NaN), "0.00 DZD")
})

test("formatAmountInput cleans and groups what the user types", () => {
  assert.equal(formatAmountInput("7560"), "7,560")
  assert.equal(formatAmountInput("7560.5"), "7,560.5")
  assert.equal(formatAmountInput("1.234"), "1.23")
  assert.equal(formatAmountInput("abc12"), "12")
  assert.equal(formatAmountInput("0007"), "7")
  assert.equal(formatAmountInput("."), "0.")
  assert.equal(formatAmountInput("1,000,000"), "1,000,000")
})

test("parseAmount reads formatted text back to a number", () => {
  assert.equal(parseAmount("7,560.50"), 7560.5)
  assert.equal(parseAmount(""), null)
  assert.equal(parseAmount("."), null)
})

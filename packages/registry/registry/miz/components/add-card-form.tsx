"use client"

import * as React from "react"
import { ArrowLeft, Lock } from "lucide-react"

import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { Input } from "@/registry/miz/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/miz/ui/select"
import { Switch } from "@/registry/miz/ui/switch"

/*
 * Block: "Add a payment source" (Top up 07.03).
 * Bank (kept, per product decision), card number grouped by 4, owner, expiry MM/YY, save toggle (on).
 * Card type is guessed from the number prefix for display only; the bank / SATIM decides.
 * The full card number is only passed to `onSubmit`; never log or store it in the app.
 */

export interface AddCardValues {
  bank: string
  /** Digits only, no spaces. */
  number: string
  owner: string
  /** "MM/YY" */
  expiry: string
  save: boolean
}

export interface AddCardFormProps {
  banks: { value: string; label: string }[]
  onSubmit: (values: AddCardValues) => void | Promise<void>
  onBack?: () => void
  /** Error from the server, e.g. "This card is not supported". */
  error?: string
  submitting?: boolean
}

const groupCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ")

function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

function expiryError(expiry: string) {
  const m = expiry.match(/^(\d{2})\/(\d{2})$/)
  if (!m) return "Use MM/YY"
  const month = Number(m[1])
  if (month < 1 || month > 12) return "Month must be 01–12"
  const now = new Date()
  const year = 2000 + Number(m[2])
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return "This card has expired"
  return undefined
}

/** Display-only guess: Edahabia cards start with 6280. */
const guessBrand = (digits: string) => (digits.length < 4 ? undefined : digits.startsWith("6280") ? "Edahabia" : "CIB")

export function AddCardForm({ banks, onSubmit, onBack, error, submitting }: AddCardFormProps) {
  const [bank, setBank] = React.useState("")
  const [number, setNumber] = React.useState("")
  const [owner, setOwner] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [save, setSave] = React.useState(true)
  const [touched, setTouched] = React.useState(false)

  const digits = number.replace(/\s/g, "")
  const errors = {
    bank: bank ? undefined : "Choose your bank",
    number: digits.length === 16 ? undefined : "Enter the 16 digits on the front of your card",
    owner: owner.trim() ? undefined : "Enter the name on the card",
    expiry: expiryError(expiry),
  }
  const valid = !Object.values(errors).some(Boolean)
  const show = (k: keyof typeof errors) => (touched ? errors[k] : undefined)
  const brand = guessBrand(digits)

  return (
    <form
      noValidate
      className="flex min-h-full flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        if (valid) void onSubmit({ bank, number: digits, owner: owner.trim(), expiry, save })
      }}
    >
      {onBack && (
        <header className="flex items-center gap-3 text-sm font-medium">
          <button type="button" aria-label="Back" onClick={onBack} className="-m-1 rounded-full p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <ArrowLeft className="size-5" />
          </button>
          Add a payment source
        </header>
      )}
      <p className="text-sm text-muted-foreground">Enter your card details to top up your balance. You can save the card for next time.</p>

      <Field label="Bank" error={show("bank")}>
        <Select value={bank} onValueChange={setBank}>
          <SelectTrigger aria-invalid={Boolean(show("bank")) || undefined}>
            <SelectValue placeholder="e.g. Algérie Poste" />
          </SelectTrigger>
          <SelectContent>
            {banks.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field label="Card number" error={show("number")} trailing={brand && <Badge variant="outline">{brand}</Badge>}>
        <Input
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="0000 0000 0000 0000"
          value={number}
          onChange={(e) => setNumber(groupCard(e.target.value))}
          aria-invalid={Boolean(show("number")) || undefined}
          className="tracking-wider tabular-nums"
        />
      </Field>

      <Field label="Name on card" error={show("owner")}>
        <Input autoComplete="cc-name" placeholder="As printed on the card" value={owner} onChange={(e) => setOwner(e.target.value)} aria-invalid={Boolean(show("owner")) || undefined} />
      </Field>

      <Field label="Expiry date" error={show("expiry")}>
        <Input
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM/YY"
          value={expiry}
          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
          aria-invalid={Boolean(show("expiry")) || undefined}
          className="tabular-nums"
        />
      </Field>

      <label className="flex items-center justify-between gap-3 rounded-lg border px-3 py-3 text-sm">
        Save this card for faster top-ups
        <Switch checked={save} onCheckedChange={setSave} />
      </label>

      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" /> Card details are sent securely to SATIM
        </p>
        <Button type="submit" size="lg" block loading={submitting}>
          Save card and continue
        </Button>
      </div>
    </form>
  )
}

function Field({ label, error, trailing, children }: { label: string; error?: string; trailing?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        {trailing}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

"use client"

import * as React from "react"
import { ArrowLeft, Pencil } from "lucide-react"

import { formatDZD } from "@/registry/miz/lib/format-dzd"
import { Button } from "@/registry/miz/ui/button"
import { MoneySummary } from "@/registry/miz/ui/money-summary"
import { PinPad } from "@/registry/miz/ui/pin-pad"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/registry/miz/ui/sheet"

/*
 * Block: Send money · Review and send (05.04) + PIN confirmation (05.05).
 * Shows who gets the money, the amount, purpose, fee and total, and the balance after.
 * "Send" opens the PIN sheet; the PIN auto-submits on the last digit.
 * `onSend` should throw an Error with a user-facing message (e.g. "Wrong PIN. 2 attempts left.").
 */

export interface Recipient {
  name: string
  /** Masked or formatted, e.g. "+213 •• •• •• 47". */
  phone: string
}

export interface SendMoneyReviewProps {
  recipient: Recipient
  amount: number
  fee?: number
  purpose?: string
  note?: string
  balance: number
  pinLength?: number
  onBack?: () => void
  onEdit: () => void
  onSend: (pin: string) => Promise<void>
  onBiometric?: () => void
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("")

export function SendMoneyReview({
  recipient,
  amount,
  fee = 0,
  purpose,
  note,
  balance,
  pinLength = 4,
  onBack,
  onEdit,
  onSend,
  onBiometric,
}: SendMoneyReviewProps) {
  const [open, setOpen] = React.useState(false)
  const [pin, setPin] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [sending, setSending] = React.useState(false)
  const total = amount + fee
  const after = balance - total

  const submit = async (value: string) => {
    setSending(true)
    try {
      await onSend(value)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. No money was sent.")
      setPin("")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex min-h-full flex-col gap-4">
      <header className="flex items-center gap-3 text-sm font-medium">
        {onBack && (
          <button type="button" aria-label="Back" onClick={onBack} className="-m-1 rounded-full p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40">
            <ArrowLeft className="size-5" />
          </button>
        )}
        Review and send
      </header>

      <section className="flex flex-col items-center gap-2 rounded-2xl border p-5 text-center">
        <span aria-hidden className="flex size-14 items-center justify-center rounded-full bg-secondary text-lg font-semibold text-secondary-foreground">
          {initials(recipient.name)}
        </span>
        <p className="text-xs text-muted-foreground">You are sending</p>
        <p className="text-3xl font-semibold text-primary tabular-nums">{formatDZD(amount)}</p>
        <p className="text-sm">
          to <span className="font-medium">{recipient.name}</span>
        </p>
        <p className="text-xs text-muted-foreground">{recipient.phone}</p>
        <Button variant="link" size="sm" onClick={onEdit}>
          <Pencil /> Edit
        </Button>
      </section>

      {(purpose || note) && (
        <dl className="flex flex-col gap-2 rounded-2xl border p-4 text-sm">
          {purpose && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Purpose</dt>
              <dd className="font-medium">{purpose}</dd>
            </div>
          )}
          {note && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Note</dt>
              <dd className="truncate font-medium">{note}</dd>
            </div>
          )}
        </dl>
      )}

      <MoneySummary
        rows={[
          { label: "Amount", value: amount },
          { label: "Fee", value: fee, fee: true },
        ]}
        total={{ label: "Total", value: total }}
      />

      <p className={after < 0 ? "text-sm text-destructive" : "text-sm text-muted-foreground"}>
        {after < 0 ? `Not enough balance. You have ${formatDZD(balance)}.` : `Balance after sending: ${formatDZD(after)}`}
      </p>

      <div className="mt-auto pt-2">
        <Button size="lg" block disabled={after < 0} onClick={() => setOpen(true)}>
          Send {formatDZD(total)}
        </Button>
      </div>

      <Sheet open={open} onOpenChange={(o) => !sending && setOpen(o)}>
        <SheetContent hideClose={sending}>
          <SheetHeader>
            <SheetTitle>Enter your PIN</SheetTitle>
            <SheetDescription>
              to send {formatDZD(total)} to {recipient.name}
            </SheetDescription>
          </SheetHeader>
          <PinPad
            value={pin}
            length={pinLength}
            error={error}
            disabled={sending}
            onBiometric={onBiometric}
            onChange={(v) => {
              setPin(v)
              setError(undefined)
            }}
            onComplete={submit}
          />
        </SheetContent>
      </Sheet>
    </div>
  )
}

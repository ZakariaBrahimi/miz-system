"use client"

import * as React from "react"

import { formatDZD } from "@/registry/miz/lib/format-dzd"
import { Button } from "@/registry/miz/ui/button"
import { CvvInput } from "@/registry/miz/ui/cvv-input"
import { OtpInput } from "@/registry/miz/ui/otp-input"
import { ProcessingSteps } from "@/registry/miz/ui/processing-steps"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/registry/miz/ui/sheet"
import { StatusSheet } from "@/registry/miz/ui/status-sheet"
import { TransactionReceipt } from "@/registry/miz/ui/transaction-receipt"
import { AddCardForm, type AddCardValues } from "@/registry/miz/components/add-card-form"
import { ChangeCardSheet, type SavedCard } from "@/registry/miz/components/change-card-sheet"
import { TopupAmount } from "@/registry/miz/components/topup-amount"

/*
 * Block: the whole "Top up by card" flow (Figma page 07), wired end to end.
 *
 *   Amount → CVV sheet → SMS code sheet (auto-submit) → Processing → Receipt
 *     ├─ Change card sheet → Add card form
 *     └─ Failure sheet → Try again (CVV) / Use another card
 *
 * You plug in the backend with three async functions; the block owns the screens and states.
 *   onPay     starts the SATIM payment after CVV; resolves with the masked phone the SMS went to
 *   onVerify  checks the SMS code; resolves with the result
 *   onAddCard saves a new card; resolves with the saved (masked) card
 */

export type TopupResult =
  | { status: "success"; newBalance: number; operationId: string; date: string }
  | { status: "wrong-code"; message?: string }
  | { status: "failed"; reason: string }

export interface TopupFlowProps {
  balance: number
  cards: SavedCard[]
  banks: { value: string; label: string }[]
  min?: number
  max?: number
  onPay: (input: { amount: number; cardId: string; cvv: string }) => Promise<{ maskedPhone: string }>
  onVerify: (code: string) => Promise<TopupResult>
  onResendCode?: () => Promise<void>
  onAddCard: (values: AddCardValues) => Promise<SavedCard>
  onDone: () => void
  onBack?: () => void
}

type Screen = "amount" | "add-card" | "processing" | "receipt"
type SheetName = "change" | "cvv" | "sms" | "failed" | null

const RESEND_SECONDS = 60

export function TopupFlow({ balance, cards: initialCards, banks, min, max, onPay, onVerify, onResendCode, onAddCard, onDone, onBack }: TopupFlowProps) {
  const [cards, setCards] = React.useState(initialCards)
  const [cardId, setCardId] = React.useState(() => (initialCards.find((c) => c.isDefault) ?? initialCards[0])?.id)
  const [screen, setScreen] = React.useState<Screen>("amount")
  const [sheet, setSheet] = React.useState<SheetName>(null)
  const [amount, setAmount] = React.useState(0)
  const [cvv, setCvv] = React.useState("")
  const [code, setCode] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string>()
  const [failure, setFailure] = React.useState("")
  const [result, setResult] = React.useState<Extract<TopupResult, { status: "success" }>>()
  const [resendIn, setResendIn] = React.useState(0)

  const card = cards.find((c) => c.id === cardId)

  React.useEffect(() => {
    if (resendIn <= 0) return
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendIn])

  const fail = (reason: string) => {
    setScreen("amount")
    setFailure(reason)
    setSheet("failed")
  }

  const pay = async (value: string) => {
    if (!card) return
    setBusy(true)
    setError(undefined)
    try {
      const { maskedPhone } = await onPay({ amount, cardId: card.id, cvv: value })
      setPhone(maskedPhone)
      setCode("")
      setResendIn(RESEND_SECONDS)
      setSheet("sms")
    } catch (e) {
      setSheet(null)
      fail(e instanceof Error ? e.message : "We couldn't start the payment. No money was taken.")
    } finally {
      setBusy(false)
      setCvv("")
    }
  }

  const verify = async (value: string) => {
    setSheet(null)
    setScreen("processing")
    try {
      const r = await onVerify(value)
      if (r.status === "success") {
        setResult(r)
        setScreen("receipt")
      } else if (r.status === "wrong-code") {
        setScreen("amount")
        setCode("")
        setError(r.message ?? "That code is not right. Try again.")
        setSheet("sms")
      } else fail(r.reason)
    } catch {
      fail("We couldn't confirm the payment in time. If money was taken, it will be returned automatically.")
    }
  }

  if (screen === "add-card") {
    return (
      <AddCardForm
        banks={banks}
        submitting={busy}
        error={error}
        onBack={() => {
          setError(undefined)
          setScreen("amount")
        }}
        onSubmit={async (values) => {
          setBusy(true)
          setError(undefined)
          try {
            const saved = await onAddCard(values)
            setCards((cs) => [...cs.filter((c) => c.id !== saved.id), saved])
            setCardId(saved.id)
            setScreen("amount")
          } catch (e) {
            setError(e instanceof Error ? e.message : "We couldn't add this card. Check the details and try again.")
          } finally {
            setBusy(false)
          }
        }}
      />
    )
  }

  if (screen === "processing") {
    return (
      <div className="flex min-h-full flex-col justify-center">
        <ProcessingSteps
          title={`Adding ${formatDZD(amount)} to your balance`}
          description="Waiting for confirmation from your bank. Please keep the app open."
          steps={[
            { label: "Card verified (CVV)", status: "done" },
            { label: "SMS code confirmed", status: "done" },
            { label: "Confirming with SATIM…", status: "active" },
          ]}
        />
      </div>
    )
  }

  if (screen === "receipt" && result && card) {
    return (
      <TransactionReceipt
        status="success"
        title="Balance topped up"
        subtitle={
          <>
            {formatDZD(amount)} added from {card.brand === "edahabia" ? "Edahabia" : "CIB"} •••• {card.last4}
            <br />
            New balance: <b className="text-foreground">{formatDZD(result.newBalance)}</b>
          </>
        }
        rows={[
          { label: "Date & time", value: result.date },
          { label: "Operation", value: "Top-up" },
          { label: "Operation ID", value: result.operationId, copy: result.operationId },
        ]}
        amount={amount}
      >
        <Button size="lg" block onClick={onDone}>
          Done
        </Button>
      </TransactionReceipt>
    )
  }

  return (
    <>
      <TopupAmount
        balance={balance}
        card={card}
        min={min}
        max={max}
        defaultAmount={amount > 0 ? amount : null}
        onBack={onBack}
        onChangeCard={() => setSheet("change")}
        onAddCard={() => setScreen("add-card")}
        onSubmit={(value) => {
          setAmount(value)
          setError(undefined)
          setSheet("cvv")
        }}
      />

      <ChangeCardSheet
        open={sheet === "change"}
        onOpenChange={(o) => setSheet(o ? "change" : null)}
        cards={cards}
        selectedId={cardId}
        onSelect={setCardId}
        onAddCard={() => {
          setSheet(null)
          setScreen("add-card")
        }}
      />

      <Sheet open={sheet === "cvv"} onOpenChange={(o) => !busy && setSheet(o ? "cvv" : null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Confirm CVV</SheetTitle>
            <SheetDescription>To pay {formatDZD(amount)} from •••• {card?.last4}</SheetDescription>
          </SheetHeader>
          <CvvInput autoFocus value={cvv} onChange={setCvv} last4={card?.last4} disabled={busy} />
          <Button size="lg" block disabled={cvv.length < 3} loading={busy} onClick={() => pay(cvv)}>
            Pay {formatDZD(amount)}
          </Button>
        </SheetContent>
      </Sheet>

      <Sheet open={sheet === "sms"} onOpenChange={(o) => setSheet(o ? "sms" : null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Enter the SMS code</SheetTitle>
            <SheetDescription>
              We sent a 6-digit code to {phone} to confirm this card is yours.
            </SheetDescription>
          </SheetHeader>
          <OtpInput
            autoFocus
            value={code}
            error={error}
            onChange={(v) => {
              setCode(v)
              setError(undefined)
            }}
            onComplete={verify}
          />
          {resendIn > 0 ? (
            <p className="text-center text-sm text-muted-foreground">Resend code in 00:{String(resendIn).padStart(2, "0")}</p>
          ) : (
            <Button
              variant="link"
              className="self-center"
              onClick={async () => {
                await onResendCode?.()
                setResendIn(RESEND_SECONDS)
              }}
            >
              Resend code
            </Button>
          )}
          <p className="text-center text-xs text-muted-foreground">The code is checked automatically once all 6 digits are entered.</p>
        </SheetContent>
      </Sheet>

      <StatusSheet
        open={sheet === "failed"}
        onOpenChange={(o) => setSheet(o ? "failed" : null)}
        status="error"
        title="Top-up didn't go through"
        description={failure}
        primaryAction={{ label: "Try again", onClick: () => setSheet("cvv") }}
        secondaryAction={{ label: "Use another card", onClick: () => setSheet("change") }}
      />
    </>
  )
}

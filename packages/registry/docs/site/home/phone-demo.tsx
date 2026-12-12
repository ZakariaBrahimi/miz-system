"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { ArrowLeft, MessageSquareText } from "lucide-react"

import { cn } from "@/lib/utils"
import { PhoneShell } from "@/docs/site/preview-frame"
import { AmountInput } from "@/registry/miz/ui/amount-input"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"
import { MoneySummary } from "@/registry/miz/ui/money-summary"
import { OtpInput } from "@/registry/miz/ui/otp-input"
import { ProcessingSteps, type StepStatus } from "@/registry/miz/ui/processing-steps"
import { TransactionReceipt } from "@/registry/miz/ui/transaction-receipt"

const screens = ["Amount", "SMS code", "Processing", "Receipt"] as const
const noop = () => {}

/** The top-up flow playing on its own, built from the real components. */
export function PhoneDemo() {
  const reduce = useReducedMotion()
  const [step, setStep] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (paused) return
    const t = setTimeout(() => setStep((s) => (s + 1) % screens.length), step === 1 ? 3600 : 3000)
    return () => clearTimeout(t)
  }, [step, paused])

  return (
    <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(circle,var(--brand-glow),transparent_65%)] blur-2xl" />
      <PhoneShell className="max-w-[340px]" screenClassName="h-[640px]">
        <div inert className="relative flex flex-col overflow-hidden" role="img" aria-label="Animated preview of the top-up flow">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={step}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -60 }}
              transition={{ duration: m.duration.slow + 0.1, ease: m.ease.standard }}
              className="flex h-full flex-col"
            >
              {step === 0 && <AmountScreen />}
              {step === 1 && <SmsScreen />}
              {step === 2 && <ProcessingScreen />}
              {step === 3 && <ReceiptScreen />}
            </motion.div>
          </AnimatePresence>
        </div>
      </PhoneShell>
      <div className="mt-5 flex justify-center gap-1.5">
        {screens.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(i)}
            aria-label={`Show ${s}`}
            className="group flex flex-col items-center gap-1.5"
          >
            <span className="relative h-1.5 w-12 overflow-hidden rounded-full bg-fd-muted">
              {i === step && !paused && (
                <motion.span
                  className="absolute inset-y-0 left-0 bg-fd-primary"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: step === 1 ? 3.6 : 3, ease: "linear" }}
                />
              )}
              {(i < step || (i === step && paused)) && <span className="absolute inset-0 bg-fd-primary" />}
            </span>
            <span className={cn("text-[11px] font-medium transition-colors", i === step ? "text-fd-foreground" : "text-fd-muted-foreground")}>{s}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Header({ title }: { title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-full bg-muted">
        <ArrowLeft className="size-4" />
      </span>
      <p className="font-semibold">{title}</p>
    </div>
  )
}

function AmountScreen() {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <Header title="Top up" />
      <AmountInput value={7500} onValueChange={noop} balance={13000} presets={[]} />
      <CardRow brand="edahabia" last4="2378" bank="Algérie Poste" action={<span className="text-sm font-medium text-primary">Change</span>} />
      <MoneySummary rows={[{ label: "Top-up amount", value: 7500 }, { label: "Card fee", value: 0, fee: true }]} total={{ label: "You pay", value: 7500 }} />
      <Button size="lg" block className="mt-auto">
        Top up 7,500.00 DZD
      </Button>
    </div>
  )
}

function SmsScreen() {
  const [code, setCode] = React.useState("")
  React.useEffect(() => {
    if (code.length >= 6) return
    const t = setTimeout(() => setCode((c) => c + "482913"[c.length]), code ? 280 : 700)
    return () => clearTimeout(t)
  }, [code])
  return (
    <div className="flex flex-1 flex-col gap-5">
      <Header title="Confirm with SMS" />
      <div className="flex flex-col items-center gap-3 pt-6 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-secondary text-primary">
          <MessageSquareText className="size-7" />
        </span>
        <p className="text-lg font-semibold">Enter the 6-digit code</p>
        <p className="text-sm text-muted-foreground">We sent it to +213 •• •• •• 47</p>
      </div>
      <div className="flex justify-center">
        <OtpInput value={code} onChange={setCode} />
      </div>
      <p className="text-center text-sm text-muted-foreground">Resend code in 0:52</p>
    </div>
  )
}

function ProcessingScreen() {
  const [n, setN] = React.useState(0)
  React.useEffect(() => {
    if (n >= 3) return
    const t = setTimeout(() => setN((x) => x + 1), 800)
    return () => clearTimeout(t)
  }, [n])
  const status = (i: number): StepStatus => (i < n ? "done" : i === n ? "active" : "pending")
  return (
    <div className="flex flex-1 flex-col justify-center">
      <ProcessingSteps
        title="Adding 7,500.00 DZD"
        description="Please keep the app open."
        steps={[
          { label: "Card verified (CVV)", status: status(0) },
          { label: "SMS code confirmed", status: status(1) },
          { label: "Confirming with SATIM", status: status(2) },
        ]}
      />
    </div>
  )
}

function ReceiptScreen() {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <TransactionReceipt
        status="success"
        title="Balance topped up"
        subtitle="New balance 20,500.00 DZD"
        rows={[
          { label: "Card", value: "Edahabia •••• 2378" },
          { label: "Operation ID", value: "TU-92348787" },
        ]}
        amount={7500}
        fee={0}
      >
        <Button size="lg" block>
          Done
        </Button>
      </TransactionReceipt>
    </div>
  )
}

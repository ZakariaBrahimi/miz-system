"use client"

import * as React from "react"
import { Delete, Fingerprint } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * Transaction PIN entry: dots + on-screen number pad (no system keyboard).
 * - `onComplete` fires when the last digit is entered: use it to submit.
 * - `error` shakes the dots and shows the message; clear `value` to let the user retry.
 * - Optional biometric key (bottom-left) via `onBiometric`.
 * Also works with a hardware keyboard (digits + Backspace) while focused.
 */

interface PinPadProps {
  value: string
  onChange: (value: string) => void
  onComplete?: (pin: string) => void
  length?: number
  error?: string
  disabled?: boolean
  onBiometric?: () => void
  className?: string
}

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const

function PinPad({ value, onChange, onComplete, length = 4, error, disabled, onBiometric, className }: PinPadProps) {
  const [shakeKey, setShakeKey] = React.useState(0)
  React.useEffect(() => {
    if (error) setShakeKey((k) => k + 1)
  }, [error])

  const press = (digit: string) => {
    if (disabled || value.length >= length) return
    const next = value + digit
    onChange(next)
    if (next.length === length) onComplete?.(next)
  }
  const back = () => !disabled && onChange(value.slice(0, -1))

  const keyCls =
    "flex h-16 items-center justify-center rounded-2xl text-2xl font-medium text-foreground transition-colors outline-none select-none hover:bg-accent active:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-40"

  return (
    <div
      data-slot="pin-pad"
      tabIndex={0}
      aria-label="PIN pad"
      onKeyDown={(e) => {
        if (/^\d$/.test(e.key)) press(e.key)
        else if (e.key === "Backspace") back()
      }}
      className={cn("flex w-full flex-col items-center gap-8 outline-none", className)}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          key={shakeKey}
          role="status"
          aria-label={`${value.length} of ${length} digits entered`}
          className={cn("flex gap-4", error && shakeKey > 0 && "animate-miz-shake")}
        >
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={cn(
                "size-4 rounded-full border-2 transition-colors",
                i < value.length ? (error ? "border-destructive bg-destructive" : "border-primary bg-primary") : "border-input"
              )}
            />
          ))}
        </div>
        <p role="alert" className="min-h-5 text-sm text-destructive">
          {error}
        </p>
      </div>

      <div className="grid w-full max-w-xs grid-cols-3 gap-2">
        {keys.map((k) => (
          <button key={k} type="button" className={keyCls} disabled={disabled} onClick={() => press(k)}>
            {k}
          </button>
        ))}
        {onBiometric ? (
          <button type="button" aria-label="Use biometrics" className={keyCls} disabled={disabled} onClick={onBiometric}>
            <Fingerprint className="size-7 text-primary" />
          </button>
        ) : (
          <span />
        )}
        <button type="button" className={keyCls} disabled={disabled} onClick={() => press("0")}>
          0
        </button>
        <button type="button" aria-label="Delete" className={keyCls} disabled={disabled || !value} onClick={back}>
          <Delete className="size-6" />
        </button>
      </div>
    </div>
  )
}

export { PinPad }
export type { PinPadProps }

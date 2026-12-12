"use client"

import * as React from "react"

import { formatAmountInput, formatDZD, parseAmount } from "@/registry/miz/lib/format-dzd"
import { cn } from "@/lib/utils"

/*
 * Big centered DZD amount field (Top up, Send money).
 * - Formats while typing: 7560.5 -> "7,560.5", shows "DZD" after the number
 * - Quick-pick chips (500 / 1000 / 2000 by default)
 * - Min / max check with a message under the field
 * - Optional "Available balance" line
 */

interface AmountInputProps {
  /** Amount in DZD, or null when empty. */
  value: number | null
  onValueChange: (value: number | null) => void
  min?: number
  max?: number
  /** Quick-pick amounts. Pass [] to hide. */
  presets?: number[]
  /** Shows "Available balance 13,000.00 DZD" under the presets. */
  balance?: number
  /** Text under the number, e.g. "Amount to add". */
  label?: string
  /** Overrides the built-in min/max message. */
  error?: string
  autoFocus?: boolean
  disabled?: boolean
  className?: string
  id?: string
}

function rangeError(value: number | null, min?: number, max?: number) {
  if (value === null) return undefined
  if (min !== undefined && value < min) return `Minimum amount is ${formatDZD(min)}`
  if (max !== undefined && value > max) return `Maximum amount is ${formatDZD(max)}`
  return undefined
}

function AmountInput({
  value,
  onValueChange,
  min,
  max,
  presets = [500, 1000, 2000],
  balance,
  label = "Amount",
  error,
  autoFocus,
  disabled,
  className,
  id,
}: AmountInputProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const [text, setText] = React.useState(() => (value === null ? "" : formatAmountInput(String(value))))

  // Keep the text in sync when the parent changes the value (e.g. a preset).
  React.useEffect(() => {
    if (parseAmount(text) !== value) setText(value === null ? "" : formatAmountInput(String(value)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const message = error ?? rangeError(value, min, max)
  const invalid = Boolean(message)

  return (
    <div data-slot="amount-input" className={cn("flex flex-col gap-3", className)}>
      <label
        htmlFor={inputId}
        className={cn(
          "flex cursor-text flex-col items-center gap-1 rounded-xl border bg-background px-4 py-5 transition-[border-color,box-shadow]",
          "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30",
          invalid ? "border-destructive focus-within:border-destructive focus-within:ring-destructive/20" : "border-primary/70",
          disabled && "pointer-events-none bg-muted opacity-70"
        )}
      >
        <span className="flex items-baseline justify-center gap-2 text-primary">
          <input
            id={inputId}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            autoFocus={autoFocus}
            disabled={disabled}
            value={text}
            aria-invalid={invalid || undefined}
            aria-describedby={message ? messageId : undefined}
            onChange={(e) => {
              const next = formatAmountInput(e.target.value)
              setText(next)
              onValueChange(parseAmount(next))
            }}
            onBlur={() => {
              if (value !== null) setText(formatDZD(value, { currency: false }))
            }}
            style={{ width: `${Math.max(text.length || 4, 1) + 0.5}ch` }}
            className="min-w-[4ch] max-w-full bg-transparent text-right text-3xl font-semibold tabular-nums outline-none placeholder:text-muted-foreground/60"
          />
          <span className="text-3xl font-semibold">DZD</span>
        </span>
        <span className="text-sm text-muted-foreground">{label}</span>
      </label>

      {message && (
        <p id={messageId} role="alert" className="-mt-1 text-center text-sm text-destructive">
          {message}
        </p>
      )}

      {presets.length > 0 && (
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${presets.length}, minmax(0, 1fr))` }}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              disabled={disabled}
              aria-pressed={value === p}
              onClick={() => onValueChange(p)}
              className={cn(
                "h-10 rounded-md border text-sm font-medium tabular-nums transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                value === p
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-foreground hover:bg-accent"
              )}
            >
              {p.toLocaleString("en-US")}
            </button>
          ))}
        </div>
      )}

      {balance !== undefined && (
        <p className="rounded-md bg-muted px-3 py-2.5 text-center text-sm text-muted-foreground">
          Available balance <span className="font-semibold text-primary">{formatDZD(balance)}</span>
        </p>
      )}
    </div>
  )
}

export { AmountInput }
export type { AmountInputProps }

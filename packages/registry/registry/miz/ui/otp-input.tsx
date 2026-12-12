"use client"

import * as React from "react"
import { OTPInput, REGEXP_ONLY_DIGITS } from "input-otp"

import { cn } from "@/lib/utils"

/*
 * SMS / PIN code boxes.
 * - Auto-fills from the SMS (autocomplete="one-time-code" on iOS, works with Android WebOTP)
 * - Calls `onComplete` as soon as the last digit is entered: use it to auto-submit
 *   (no Confirm button needed)
 * - `error` turns the boxes red, shakes once and shows the message
 * - `masked` hides digits (for PIN / CVV)
 */

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  /** Called with the full code when every box is filled. */
  onComplete?: (code: string) => void
  length?: number
  error?: string
  masked?: boolean
  disabled?: boolean
  autoFocus?: boolean
  className?: string
  "aria-label"?: string
}

function OtpInput({
  value,
  onChange,
  onComplete,
  length = 6,
  error,
  masked = false,
  disabled,
  autoFocus,
  className,
  "aria-label": ariaLabel = "Verification code",
}: OtpInputProps) {
  const messageId = React.useId()
  // Re-key on each new error so the shake animation replays.
  const [shakeKey, setShakeKey] = React.useState(0)
  React.useEffect(() => {
    if (error) setShakeKey((k) => k + 1)
  }, [error])

  return (
    <div data-slot="otp-input" className={cn("flex flex-col items-center gap-2", className)}>
      <OTPInput
        key={shakeKey}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        maxLength={length}
        pattern={REGEXP_ONLY_DIGITS}
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus={autoFocus}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? messageId : undefined}
        containerClassName={cn(
          "flex w-full items-center justify-center gap-2 has-disabled:opacity-60",
          error && shakeKey > 0 && "animate-miz-shake"
        )}
        render={({ slots }) => (
          <>
            {slots.map((slot, i) => (
              <div
                key={i}
                className={cn(
                  "relative flex aspect-[6/7] w-full max-w-12 items-center justify-center rounded-lg border bg-background text-2xl font-semibold text-primary tabular-nums transition-[border-color,box-shadow]",
                  slot.char ? "border-border bg-muted/40" : "border-border",
                  slot.isActive && "border-ring ring-[3px] ring-ring/30",
                  error && "border-destructive bg-destructive/5 ring-destructive/20"
                )}
              >
                {slot.char !== null ? (masked ? "•" : slot.char) : null}
                {slot.hasFakeCaret && (
                  <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="h-6 w-px animate-pulse bg-foreground" />
                  </span>
                )}
              </div>
            ))}
          </>
        )}
      />
      {error && (
        <p id={messageId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export { OtpInput }
export type { OtpInputProps }

"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { OtpInput } from "@/registry/miz/ui/otp-input"

/*
 * Card CVV: 3 boxes plus a hint showing where the code is printed.
 * Digits are masked once typed. `onComplete` fires on the 3rd digit.
 */

interface CvvInputProps {
  value: string
  onChange: (value: string) => void
  onComplete?: (cvv: string) => void
  /** Last 4 digits of the card, shown in the hint. */
  last4?: string
  error?: string
  disabled?: boolean
  autoFocus?: boolean
  className?: string
}

function CvvInput({ value, onChange, onComplete, last4, error, disabled, autoFocus, className }: CvvInputProps) {
  return (
    <div data-slot="cvv-input" className={cn("flex flex-col gap-4", className)}>
      <OtpInput
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        length={3}
        masked
        error={error}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label="Card security code (CVV)"
        className="mx-auto w-full max-w-48"
      />
      <div className="flex items-center gap-3 rounded-lg bg-accent px-3 py-2.5">
        <span aria-hidden className="relative h-8 w-12 shrink-0 overflow-hidden rounded-[5px] bg-gradient-to-br from-[#E2B93B] to-[#B98B12]">
          <span className="absolute inset-x-0 top-1.5 h-2 bg-black/70" />
          <span className="absolute right-1 bottom-1.5 rounded-[2px] bg-white px-1 text-[7px] leading-3 font-bold text-destructive">123</span>
        </span>
        <p className="text-xs text-muted-foreground">
          The 3-digit code printed on the back of your card{last4 ? ` ending in ${last4}` : ""}.
        </p>
      </div>
    </div>
  )
}

export { CvvInput }
export type { CvvInputProps }

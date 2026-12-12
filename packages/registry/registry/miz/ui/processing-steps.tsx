"use client"

import * as React from "react"
import { Check, Loader2, X } from "lucide-react"

import { cn } from "@/lib/utils"

/*
 * "Payment in progress" screen content: spinner, title, reassurance, and a live checklist.
 *   Card verified (CVV)          ✓
 *   SMS code confirmed           ✓
 *   Confirming with SATIM…       ◌
 * Announced to screen readers as steps change. Pair with a screen that blocks Back.
 */

type StepStatus = "done" | "active" | "pending" | "error"

interface ProcessingStep {
  label: React.ReactNode
  status: StepStatus
}

interface ProcessingStepsProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  steps: ProcessingStep[]
}

function StepIcon({ status }: { status: StepStatus }) {
  if (status === "done")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-success text-success-foreground">
        <Check className="size-3" strokeWidth={3} />
      </span>
    )
  if (status === "error")
    return (
      <span className="flex size-5 items-center justify-center rounded-full bg-destructive text-white">
        <X className="size-3" strokeWidth={3} />
      </span>
    )
  if (status === "active") return <Loader2 className="size-5 animate-spin text-primary" />
  return <span className="size-5 rounded-full border-2 border-input" />
}

function ProcessingSteps({ title, description, steps, className, ...props }: ProcessingStepsProps) {
  const failed = steps.some((s) => s.status === "error")
  return (
    <div data-slot="processing-steps" className={cn("flex flex-col items-center gap-6 text-center", className)} {...props}>
      <div className="relative size-18">
        <svg viewBox="0 0 72 72" className={cn("size-18", !failed && "animate-spin [animation-duration:1.2s]")} aria-hidden>
          <circle cx="36" cy="36" r="31" fill="none" strokeWidth="6" className="stroke-border" />
          {!failed && (
            <circle
              cx="36"
              cy="36"
              r="31"
              fill="none"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="130 200"
              className="stroke-primary"
            />
          )}
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-semibold text-balance text-foreground">{title}</h2>
        {description && <p className="text-sm text-balance text-muted-foreground">{description}</p>}
      </div>
      <ol aria-live="polite" className="flex w-full flex-col gap-3 rounded-2xl border bg-card p-4 text-left">
        {steps.map((step, i) => (
          <li key={i} className="flex items-center gap-3 text-sm" aria-current={step.status === "active" ? "step" : undefined}>
            <StepIcon status={step.status} />
            <span
              className={cn(
                step.status === "done" && "text-muted-foreground",
                step.status === "active" && "font-medium text-foreground",
                step.status === "pending" && "text-muted-foreground/70",
                step.status === "error" && "font-medium text-destructive"
              )}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export { ProcessingSteps }
export type { ProcessingStepsProps, ProcessingStep, StepStatus }

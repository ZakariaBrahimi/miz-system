"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, CircleX } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/miz/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/registry/miz/ui/sheet"

/*
 * Result bottom sheet: success, failure or warning, with up to two actions.
 * Failure copy should say what happened and whether money was taken, e.g.
 *   title "Top-up didn't go through"
 *   description "Not enough funds on Edahabia •••• 2378. No money was taken from your card."
 *   primary "Try again", secondary "Use another card".
 */

type Status = "success" | "error" | "warning"

const tone: Record<Status, { icon: React.ElementType; ring: string }> = {
  success: { icon: CircleCheck, ring: "bg-success/12 text-success" },
  error: { icon: CircleX, ring: "bg-destructive/10 text-destructive" },
  warning: { icon: CircleAlert, ring: "bg-warning text-warning-foreground" },
}

interface StatusAction {
  label: React.ReactNode
  onClick?: () => void
  loading?: boolean
}

interface StatusSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  status: Status
  title: React.ReactNode
  description?: React.ReactNode
  /** Replaces the default icon (e.g. an illustration). */
  icon?: React.ReactNode
  primaryAction?: StatusAction
  secondaryAction?: StatusAction
  children?: React.ReactNode
  className?: string
}

function StatusSheet({
  open,
  onOpenChange,
  status,
  title,
  description,
  icon,
  primaryAction,
  secondaryAction,
  children,
  className,
}: StatusSheetProps) {
  const { icon: Icon, ring } = tone[status]
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className={cn("items-center", className)} role={status === "error" ? "alertdialog" : "dialog"}>
        <div className={cn("flex size-16 items-center justify-center rounded-full", !icon && ring)}>
          {icon ?? <Icon className="size-8" />}
        </div>
        <SheetHeader>
          <SheetTitle className="text-lg">{title}</SheetTitle>
          {description && <SheetDescription className="text-balance">{description}</SheetDescription>}
        </SheetHeader>
        {children}
        {(primaryAction || secondaryAction) && (
          <SheetFooter className="w-full">
            {primaryAction && (
              <Button size="lg" block loading={primaryAction.loading} onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            )}
            {secondaryAction && (
              <Button variant="ghost" size="lg" block loading={secondaryAction.loading} onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { StatusSheet }
export type { StatusSheetProps, StatusAction }

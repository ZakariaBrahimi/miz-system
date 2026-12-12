"use client"

import * as React from "react"
import { CircleCheck, CircleX, Info, Loader2, TriangleAlert } from "lucide-react"
import { Toaster as Sonner, toast, type ToasterProps } from "sonner"

/*
 * Toasts ("Copied", "Card saved", "Payment failed").
 * Put <Toaster /> once in the root layout, then call toast.success("Card saved").
 * Mizaniya defaults: top-center (clear of the bottom buttons on mobile), theme colors,
 * 12px corners. Works without next-themes: pass `theme="dark"` yourself if needed.
 */
function Toaster({ position = "top-center", theme = "light", ...props }: ToasterProps) {
  return (
    <Sonner
      theme={theme}
      position={position}
      className="toaster group"
      icons={{
        success: <CircleCheck className="size-4 text-success" />,
        error: <CircleX className="size-4 text-destructive" />,
        warning: <TriangleAlert className="size-4 text-warning-foreground" />,
        info: <Info className="size-4 text-primary" />,
        loading: <Loader2 className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      toastOptions={{ classNames: { toast: "font-sans text-sm", description: "!text-muted-foreground" } }}
      {...props}
    />
  )
}

export { Toaster, toast }

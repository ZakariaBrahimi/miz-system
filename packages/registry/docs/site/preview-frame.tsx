"use client"

import * as React from "react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { Code2, Eye, RotateCcw, Smartphone } from "lucide-react"

import { cn } from "@/lib/utils"

type Tab = "preview" | "code"

/**
 * Live preview with an animated Preview / Code switch.
 * `phone` puts blocks in a device frame; "Replay" remounts the example.
 */
export function PreviewFrame({
  preview,
  code,
  phone,
  v0Url,
  className,
}: {
  preview: React.ReactNode
  code: React.ReactNode
  phone?: boolean
  v0Url?: string
  className?: string
}) {
  const [tab, setTab] = React.useState<Tab>("preview")
  const [run, setRun] = React.useState(0)
  const id = React.useId()

  return (
    <div className={cn("not-prose my-6 overflow-hidden rounded-2xl border bg-fd-card shadow-sm", className)}>
      <div className="flex items-center gap-2 border-b bg-fd-muted/40 px-2 py-1.5">
        <LayoutGroup id={id}>
          <div role="tablist" className="flex items-center gap-1">
            {(["preview", "code"] as const).map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn(
                  "relative flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                  tab === t ? "text-fd-foreground" : "text-fd-muted-foreground hover:text-fd-foreground"
                )}
              >
                {tab === t && (
                  <motion.span
                    layoutId="pill"
                    className="absolute inset-0 rounded-lg border bg-fd-background shadow-xs"
                    transition={m.spring.snappy}
                  />
                )}
                <span className="relative flex items-center gap-1.5">
                  {t === "preview" ? <Eye className="size-3.5" /> : <Code2 className="size-3.5" />}
                  {t === "preview" ? "Preview" : "Code"}
                </span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <div className="ml-auto flex items-center gap-1">
          {phone && (
            <span className="hidden items-center gap-1 rounded-md px-2 text-xs text-fd-muted-foreground sm:flex">
              <Smartphone className="size-3.5" /> 393 × 760
            </span>
          )}
          {tab === "preview" && (
            <button
              type="button"
              onClick={() => setRun((r) => r + 1)}
              aria-label="Replay example"
              title="Replay"
              className="group grid size-8 place-items-center rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
            >
              <RotateCcw className="size-3.5 transition-transform duration-500 group-active:-rotate-[360deg]" />
            </button>
          )}
          {v0Url && (
            <a
              href={v0Url}
              target="_blank"
              rel="noreferrer"
              className="flex h-8 items-center gap-1.5 rounded-md border bg-fd-background px-2.5 text-xs font-medium hover:bg-fd-accent"
            >
              Open in <V0Logo />
            </a>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: m.duration.base, ease: m.ease.standard }}
        >
          {tab === "preview" ? (
            <div className={cn("miz-canvas relative", phone ? "px-2 py-8 sm:py-12" : "grid min-h-80 place-items-center p-6 sm:p-12")}>
              <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,var(--brand-glow),transparent_70%)]" />
              {phone ? (
                <PhoneShell key={run}>{preview}</PhoneShell>
              ) : (
                <div key={run} className="relative flex w-full justify-center">
                  {preview}
                </div>
              )}
            </div>
          ) : (
            <div className="max-h-[640px] overflow-auto [&_figure]:my-0 [&_figure]:rounded-none [&_figure]:border-0 [&_figure]:shadow-none">{code}</div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/** Device frame with a status bar, used for blocks. */
export function PhoneShell({ children, className, screenClassName }: { children: React.ReactNode; className?: string; screenClassName?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[409px] rounded-[2.6rem] border bg-fd-background p-2 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)] ring-1 ring-black/5 dark:ring-white/10",
        className
      )}
    >
      <div className={cn("relative flex h-[760px] flex-col overflow-hidden rounded-[2.1rem] border bg-background", screenClassName)}>
        <div className="flex h-9 shrink-0 items-center justify-between px-7 text-[11px] font-semibold">
          <span>9:41</span>
          <span className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-foreground" />
          <span className="flex items-center gap-1">
            <span className="h-2 w-3.5 rounded-[2px] border border-current" />
          </span>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto px-4 pt-2 pb-8 [&>*]:flex-1">{children}</div>
      </div>
    </div>
  )
}

function V0Logo() {
  return (
    <svg viewBox="0 0 40 20" className="h-3 w-auto" aria-label="v0" fill="currentColor">
      <path d="M23.3919 0H32.9188C36.7819 0 39.9136 3.13165 39.9136 6.99475V16.0805H36.0006V6.99475C36.0006 6.90167 35.9969 6.80925 35.9898 6.71766L26.4628 16.079C26.4949 16.08 26.5272 16.0805 26.5595 16.0805H36.0006V19.7762H26.5595C22.6964 19.7762 19.4788 16.6139 19.4788 12.7508V3.68923H23.3919V12.7508C23.3919 12.9253 23.4054 13.0977 23.4316 13.2668L33.1682 3.6995C33.0861 3.6927 33.003 3.68923 32.9188 3.68923H23.3919V0Z" />
      <path d="M13.7688 19.0956L0 3.68759H5.53933L13.6231 12.7337V3.68759H17.7535V17.5746C17.7535 19.6705 15.1654 20.6584 13.7688 19.0956Z" />
    </svg>
  )
}

"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { Play } from "lucide-react"

import { cn } from "@/lib/utils"

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function Swatch({ name, hex, index }: { name: string; hex: string; index: number }) {
  const [copied, setCopied] = React.useState(false)
  const dark = luminance(hex) < 0.55
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.03, duration: m.duration.slow, ease: m.ease.decelerate }}
      whileHover={{ y: -3, scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onClick={() =>
        navigator.clipboard.writeText(hex).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1200)
        })
      }
      aria-label={`Copy ${hex}`}
      className="group flex flex-col overflow-hidden rounded-xl border text-left shadow-xs"
    >
      <span className={cn("relative grid h-14 place-items-center text-[11px] font-semibold", dark ? "text-white" : "text-slate-900")} style={{ background: hex }}>
        <AnimatePresence>
          {copied && (
            <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              Copied
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="flex flex-col bg-fd-card px-2 py-1.5">
        <span className="text-xs font-semibold">{name}</span>
        <span className="font-mono text-[10px] text-fd-muted-foreground uppercase">{hex}</span>
      </span>
    </motion.button>
  )
}

/** Plays each duration/easing and spring token on a dot, so you can feel them. */
export function MotionPlayground() {
  const [run, setRun] = React.useState(0)
  const easings = Object.entries(m.ease)
  const springs = Object.entries(m.spring)
  return (
    <div className="not-prose my-6 flex flex-col gap-4 rounded-2xl border p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-fd-muted-foreground">Each dot moves with one token (duration `slow`, 320 ms).</p>
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="flex h-9 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Play className="size-3.5" /> Play
        </button>
      </div>
      {[...easings.map(([name, ease]) => ({ name: `easing.${name}`, transition: { duration: m.duration.slow * 2, ease } })),
        ...springs.map(([name, spring]) => ({ name: `spring.${name}`, transition: spring }))].map((row) => (
        <div key={row.name} className="flex items-center gap-4">
          <code className="w-36 shrink-0 text-[13px]">{row.name}</code>
          <div className="relative h-8 flex-1 rounded-full bg-fd-muted">
            <motion.span
              key={run}
              className="absolute top-1 left-1 size-6 rounded-full bg-primary shadow"
              initial={{ left: "4px" }}
              animate={{ left: run ? "calc(100% - 28px)" : "4px" }}
              transition={row.transition}
            />
          </div>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-5">
        {Object.entries(m.duration).map(([name, s]) => (
          <div key={name} className="rounded-lg bg-fd-muted/60 px-3 py-2">
            <code className="text-[13px] font-semibold">{name}</code>
            <p className="text-xs text-fd-muted-foreground">{Math.round(s * 1000)} ms</p>
          </div>
        ))}
      </div>
    </div>
  )
}

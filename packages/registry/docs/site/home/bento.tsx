"use client"

import * as React from "react"
import Link from "next/link"
import { motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { ArrowUpRight, Languages, Moon } from "lucide-react"

import { cn } from "@/lib/utils"
import { formatAmountInput, formatDZD, parseAmount } from "@/registry/miz/lib/format-dzd"
import { Badge } from "@/registry/miz/ui/badge"
import { Button } from "@/registry/miz/ui/button"
import { CardRow } from "@/registry/miz/ui/card-row"
import { PinPad } from "@/registry/miz/ui/pin-pad"

function Tile({ title, text, href, className, children, index }: { title: string; text: string; href: string; className?: string; children: React.ReactNode; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ delay: index * 0.07, duration: m.duration.emphasis, ease: m.ease.decelerate }}
      className={cn("group relative flex flex-col overflow-hidden rounded-3xl border bg-fd-card shadow-xs transition-shadow hover:shadow-[0_20px_60px_-24px_var(--brand-glow)]", className)}
    >
      <div className="miz-canvas relative flex flex-1 items-center justify-center p-6">{children}</div>
      <Link href={href} className="flex items-start justify-between gap-3 border-t p-5">
        <span>
          <span className="block font-semibold">{title}</span>
          <span className="text-sm text-fd-muted-foreground">{text}</span>
        </span>
        <ArrowUpRight className="size-5 shrink-0 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fd-primary" />
      </Link>
    </motion.div>
  )
}

function PinTile() {
  const [pin, setPin] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [ok, setOk] = React.useState(false)
  return (
    <div className="flex w-full max-w-[260px] flex-col items-center gap-2">
      <PinPad
        value={pin}
        onChange={(v) => {
          setPin(v)
          setError(undefined)
          setOk(false)
        }}
        onComplete={(v) => (v === "1234" ? setOk(true) : setError("Wrong PIN. Try 1234."))}
        error={error}
      />
      <p className={cn("h-5 text-sm", ok ? "text-success" : "text-fd-muted-foreground")}>{ok ? "PIN accepted" : "Try 1234"}</p>
    </div>
  )
}

function MoneyTile() {
  const [text, setText] = React.useState("7560.5")
  const value = parseAmount(formatAmountInput(text))
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <input
        value={formatAmountInput(text)}
        onChange={(e) => setText(e.target.value)}
        inputMode="decimal"
        aria-label="Type an amount"
        className="h-12 rounded-xl border bg-background px-4 text-lg font-semibold tabular-nums outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      />
      <motion.p key={value ?? "empty"} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-center text-2xl font-bold tabular-nums">
        {formatDZD(value ?? 0)}
      </motion.p>
    </div>
  )
}

function CardsTile() {
  const [sel, setSel] = React.useState("a")
  return (
    <div className="flex w-full max-w-sm flex-col gap-2" role="radiogroup" aria-label="Cards">
      <CardRow brand="edahabia" last4="2378" bank="Algérie Poste" badge={<Badge variant="secondary">Default</Badge>} selected={sel === "a"} onSelect={() => setSel("a")} />
      <CardRow brand="cib" last4="4410" bank="BNA" selected={sel === "b"} onSelect={() => setSel("b")} />
    </div>
  )
}

function ModesTile() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      <div className="light rounded-2xl border bg-background p-3 text-foreground">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">Light</p>
        <Button size="sm" block>Top up</Button>
      </div>
      <div className="dark rounded-2xl border bg-background p-3 text-foreground">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Moon className="size-3" /> Dark
        </p>
        <Button size="sm" block>Top up</Button>
      </div>
      <div dir="rtl" lang="ar" className="col-span-2 flex items-center justify-between rounded-2xl border bg-background p-3 text-foreground">
        <span className="flex items-center gap-1.5 text-sm font-medium">
          <Languages className="size-4" /> إعادة الشحن
        </span>
        <Badge variant="success">ناجحة</Badge>
      </div>
    </div>
  )
}

export function Bento() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 md:px-6">
      <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10 max-w-2xl">
        <p className="mb-2 text-sm font-semibold text-fd-primary">Built for payments</p>
        <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">The hard parts, already solved</h2>
        <p className="mt-3 text-fd-muted-foreground">Everything below is live. Tap it.</p>
      </motion.div>
      <div className="grid gap-4 md:grid-cols-3">
        <Tile index={0} className="md:row-span-2" title="PIN pad" text="Auto-submit, error shake, keyboard and biometrics." href="/docs/payments/pin-pad">
          <PinTile />
        </Tile>
        <Tile index={1} className="md:col-span-2" title="One money format" text="7,560.00 DZD everywhere, formatted while you type." href="/docs/payments/format-dzd">
          <MoneyTile />
        </Tile>
        <Tile index={2} title="Saved cards" text="Card art, masked number, selectable." href="/docs/payments/card-row">
          <CardsTile />
        </Tile>
        <Tile index={3} title="Dark mode & Arabic" text="Every component, both themes, RTL." href="/docs/theming">
          <ModesTile />
        </Tile>
      </div>
    </section>
  )
}

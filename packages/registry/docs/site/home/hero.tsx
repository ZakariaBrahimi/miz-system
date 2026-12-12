"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { ArrowRight, Sparkles } from "lucide-react"

import { Command } from "@/docs/site/copy-button"
import { PhoneDemo } from "./phone-demo"

const rise = {
  hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: m.duration.emphasis, ease: m.ease.decelerate } },
}

export function Hero({ count }: { count: number }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="miz-grid absolute inset-0 -z-10" />
      <div aria-hidden className="absolute top-[-20%] left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,var(--brand-glow),transparent_70%)]" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pt-16 pb-20 md:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09 } } }} className="flex min-w-0 flex-col items-start gap-6">
          <motion.span variants={rise} className="inline-flex items-center gap-2 rounded-full border bg-fd-card/80 px-3 py-1 text-xs font-medium shadow-xs backdrop-blur">
            <Sparkles className="size-3.5 text-fd-primary" />
            {count} components · shadcn registry · web + Flutter
          </motion.span>
          <motion.h1 variants={rise} className="text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Payment UI that feels{" "}
            <span className="bg-gradient-to-r from-[#2F769D] via-[#62A9D0] to-[#2F769D] bg-[length:200%_auto] bg-clip-text text-transparent [animation:shine_6s_linear_infinite] motion-reduce:animate-none">
              effortless
            </span>
          </motion.h1>
          <motion.p variants={rise} className="max-w-xl text-lg text-fd-muted-foreground text-pretty">
            The Mizaniya Pay design system for web apps. Amount inputs, PIN pads, receipts and the whole top-up flow, copied into your app by the shadcn CLI.
            You own the code.
          </motion.p>
          <motion.div variants={rise} className="flex flex-wrap gap-3">
            <Link
              href="/docs/installation"
              className="group inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground shadow-[0_8px_30px_-8px_var(--brand-glow)] transition-transform hover:bg-primary/90 active:scale-[0.98]"
            >
              Get started
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/docs/components"
              className="inline-flex h-11 items-center rounded-xl border bg-fd-background px-5 text-sm font-medium transition-colors hover:bg-fd-accent"
            >
              Browse components
            </Link>
          </motion.div>
          <motion.div variants={rise} className="w-full max-w-md">
            <Command command="npx shadcn@latest add @miz/topup-flow" />
          </motion.div>
        </motion.div>
        <motion.div
          className="min-w-0"
          initial={{ opacity: 0, y: 40, rotate: -2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ ...m.spring.gentle, delay: 0.25 }}
        >
          <PhoneDemo />
        </motion.div>
      </div>
    </section>
  )
}

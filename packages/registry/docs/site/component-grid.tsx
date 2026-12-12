"use client"

import Link from "next/link"
import { motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { ArrowUpRight } from "lucide-react"

export type GridItem = { name: string; title: string; description: string; href: string; tag: string }

/** Cards that fade up in a stagger and lift on hover. */
export function ComponentGrid({ items, columns = 3 }: { items: GridItem[]; columns?: 2 | 3 }) {
  return (
    <motion.div
      className={`not-prose my-6 grid gap-3 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{ show: { transition: { staggerChildren: 0.035 } } }}
    >
      {items.map((i) => (
        <motion.div
          key={i.name}
          variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: m.duration.slow, ease: m.ease.decelerate } } }}
          whileHover={{ y: -4 }}
          transition={m.spring.snappy}
        >
          <Link
            href={i.href}
            className="group relative flex h-full flex-col gap-1.5 overflow-hidden rounded-2xl border bg-fd-card p-4 shadow-xs transition-[border-color,box-shadow] hover:border-fd-primary/40 hover:shadow-[0_12px_40px_-16px_var(--brand-glow)]"
          >
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-fd-primary/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            <span className="flex items-center justify-between">
              <span className="text-[11px] font-medium tracking-wide text-fd-primary uppercase">{i.tag}</span>
              <ArrowUpRight className="size-4 text-fd-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fd-primary" />
            </span>
            <span className="font-semibold">{i.title}</span>
            <span className="text-sm leading-snug text-fd-muted-foreground">{i.description}</span>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  )
}

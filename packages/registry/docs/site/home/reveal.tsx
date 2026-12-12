"use client"

import { motion } from "motion/react"
import { motion as m } from "@miz/tokens"

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ delay, duration: m.duration.emphasis, ease: m.ease.decelerate }}
    >
      {children}
    </motion.div>
  )
}

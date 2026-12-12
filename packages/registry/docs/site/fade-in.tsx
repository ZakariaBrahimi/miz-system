"use client"

import { motion } from "motion/react"
import { motion as m } from "@miz/tokens"

/** Page content slides in on every route change (keyed by URL). */
export function FadeIn({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: m.duration.slow, ease: m.ease.decelerate }}
    >
      {children}
    </motion.div>
  )
}

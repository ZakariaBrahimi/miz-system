import { cn } from "@/lib/utils"

/** Mizaniya mark: a balance (mizan) in a rounded tile. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("shrink-0", className)}>
      <rect width="32" height="32" rx="9" fill="#1F4E67" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="8.5" fill="none" stroke="#fff" strokeOpacity="0.15" />
      <path d="M16 8v15M10 23h12M9 12h14" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 12l-2.5 5.5h5L9 12zM23 12l-2.5 5.5h5L23 12z" fill="#F8E91D" />
    </svg>
  )
}

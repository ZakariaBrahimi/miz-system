"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

type Section = { title: string; items: { name: string; title: string }[] }

export function NavLinks({ sections }: { sections: Section[] }) {
  const pathname = usePathname()
  return (
    <nav className="flex flex-col gap-6 text-sm">
      {sections.map((s) => (
        <div key={s.title} className="flex flex-col gap-0.5">
          <p className="mb-1 px-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{s.title}</p>
          {s.items.map((i) => {
            const href = i.name ? `/docs/${i.name}` : "/"
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-2 py-1.5 text-foreground/80 hover:bg-accent hover:text-foreground",
                  active && "bg-secondary font-medium text-secondary-foreground hover:bg-secondary"
                )}
              >
                {i.title}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

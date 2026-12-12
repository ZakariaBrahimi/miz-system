import type { Metadata } from "next"
import Link from "next/link"

import { Nav } from "@/docs/site/nav"
import "./globals.css"

export const metadata: Metadata = {
  title: { default: "Mizaniya UI", template: "%s · Mizaniya UI" },
  description: "Mizaniya Pay components for web apps, installed with the shadcn CLI.",
  robots: { index: false, follow: false },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="grid size-7 place-items-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">M</span>
              Mizaniya UI
            </Link>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {process.env.MIZ_REGISTRY_PUBLIC === "true" ? "Public preview" : "Private"}
            </span>
            <a
              href="https://miz-system-react.vercel.app"
              className="ml-auto text-sm text-muted-foreground hover:text-foreground"
            >
              Storybook
            </a>
          </div>
        </header>
        <div className="mx-auto flex max-w-7xl gap-10 px-4 lg:px-6">
          <Nav />
          <main className="min-w-0 flex-1 py-8 lg:py-10">{children}</main>
        </div>
      </body>
    </html>
  )
}

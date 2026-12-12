import Link from "next/link"

import { groups } from "@/docs/registry"
import { Code, Command } from "@/docs/site/code"
import { RegistryConfig } from "@/docs/site/registry-config"

export default function Home() {
  // Read at build time: MIZ_REGISTRY_PUBLIC=true means no token header and no token step.
  const isPublic = process.env.MIZ_REGISTRY_PUBLIC === "true"
  return (
    <div className="flex max-w-4xl flex-col gap-12">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Mizaniya UI</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Mizaniya Pay components for web apps. You don&apos;t install a package: the shadcn CLI copies each
          component&apos;s code into your app, already styled with Mizaniya colors. You own that code and can change it.
        </p>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="text-xl font-semibold">Set up an app</h2>
        <Step n={1} title="Set up shadcn once (Next.js or Vite, with Tailwind v4)">
          <Command command="npx shadcn@latest init" />
        </Step>
        <Step
          n={2}
          title="Add the Mizaniya registry to components.json"
          hint="Use a Radix style such as new-york. With a Base UI style (base-*), the CLI changes our components when it installs them."
        >
          <RegistryConfig isPublic={isPublic} />
        </Step>
        {!isPublic && (
          <Step n={3} title="Put the registry token in .env.local" hint="Ask the design system team for the token. Never commit it.">
            <Code title=".env.local" code="MIZ_REGISTRY_TOKEN=…" />
          </Step>
        )}
        <Step n={isPublic ? 3 : 4} title="Add the theme, then any component or block">
          <div className="flex flex-col gap-2">
            <Command command="npx shadcn@latest add @miz/miz-theme" />
            <Command command="npx shadcn@latest add @miz/topup-flow" />
          </div>
        </Step>
        <p className="text-sm text-muted-foreground">
          Font: the theme uses Satoshi (and IBM Plex Sans Arabic for Arabic). Satoshi isn&apos;t on Google Fonts, so
          self-host it with <code className="rounded bg-muted px-1 py-0.5 text-[13px]">next/font/local</code>.
        </p>
      </section>

      {groups.map((g) => (
        <section key={g.title} className="flex flex-col gap-4">
          <h2 className="text-xl font-semibold">
            {g.title} <span className="font-normal text-muted-foreground">· {g.items.length}</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {g.items.map((i) => (
              <Link
                key={i.name}
                href={`/docs/${i.name}`}
                className="flex flex-col gap-1 rounded-2xl border p-4 transition-colors hover:border-primary/40 hover:bg-accent"
              >
                <span className="font-medium">{i.title}</span>
                <span className="text-sm text-muted-foreground">{i.description}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="pt-0.5 font-medium">{title}</p>
        {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        {children}
      </div>
    </div>
  )
}

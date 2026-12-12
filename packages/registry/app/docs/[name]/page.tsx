import { readFileSync } from "node:fs"
import { join } from "node:path"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { examples } from "@/docs/examples"
import { appImports, getItem, groupOf, installedPath, items } from "@/docs/registry"
import { Code, Command } from "@/docs/site/code"
import { PreviewTabs } from "@/docs/site/preview-tabs"

type Props = { params: Promise<{ name: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return items.map((i) => ({ name: i.name }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getItem((await params).name)
  return item ? { title: item.title, description: item.description } : {}
}

export default async function ItemPage({ params }: Props) {
  const { name } = await params
  const item = getItem(name)
  const Example = examples[name]
  if (!item || !Example) notFound()

  const source = appImports(readFileSync(join(process.cwd(), "docs/examples", `${name}.tsx`), "utf8"))
  const isBlock = item.type === "registry:block"
  const index = items.indexOf(item)
  const prev = items[index - 1]
  const next = items[index + 1]
  const registryDeps = (item.registryDependencies ?? []).filter((d) => d !== "utils")

  return (
    <article className="flex max-w-4xl flex-col gap-10">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">{groupOf(name)}</p>
        <h1 className="text-3xl font-bold tracking-tight">{item.title}</h1>
        <p className="text-lg text-muted-foreground">{item.description}</p>
      </header>

      <PreviewTabs
        phone={isBlock}
        preview={<Example />}
        code={<Code title={`Example · ${name}`} code={source} />}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Install</h2>
        <Command command={`npx shadcn@latest add @miz/${name}`} />
        {item.files && (
          <p className="text-sm text-muted-foreground">
            Adds{" "}
            {item.files.map((f) => (
              <code key={f.path} className="rounded bg-muted px-1 py-0.5 text-[13px] text-foreground">
                {installedPath(f)}
              </code>
            ))}
            {name === "miz-theme" ? null : " to your app."}
          </p>
        )}
        {name === "miz-theme" && (
          <p className="text-sm text-muted-foreground">Writes the colors, radius and font into your global CSS file.</p>
        )}
      </section>

      {(registryDeps.length > 0 || (item.dependencies ?? []).length > 0) && (
        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold">Installed with it</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {registryDeps.length > 0 && (
              <div className="flex flex-col gap-2 rounded-2xl border p-4">
                <p className="text-sm font-medium">Mizaniya components</p>
                <div className="flex flex-wrap gap-1.5">
                  {registryDeps.map((d) => {
                    const dep = d.replace("@miz/", "")
                    return (
                      <Link
                        key={d}
                        href={`/docs/${dep}`}
                        className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground hover:bg-primary hover:text-primary-foreground"
                      >
                        {getItem(dep)?.title ?? dep}
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}
            {(item.dependencies ?? []).length > 0 && (
              <div className="flex flex-col gap-2 rounded-2xl border p-4">
                <p className="text-sm font-medium">npm packages</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.dependencies!.map((d) => (
                    <code key={d} className="rounded-full bg-muted px-2.5 py-1 text-xs">
                      {d}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      <nav className="flex justify-between gap-4 border-t pt-6 text-sm">
        {prev ? (
          <Link href={`/docs/${prev.name}`} className="text-muted-foreground hover:text-foreground">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/docs/${next.name}`} className="text-right text-muted-foreground hover:text-foreground">
            {next.title} →
          </Link>
        )}
      </nav>
    </article>
  )
}

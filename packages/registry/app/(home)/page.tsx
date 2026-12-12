import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { groups, items } from "@/docs/registry"
import { Bento } from "@/docs/site/home/bento"
import { Hero } from "@/docs/site/home/hero"
import { Reveal } from "@/docs/site/home/reveal"

export default function Home() {
  const names = items.filter((i) => i.type !== "registry:theme" && i.type !== "registry:lib").map((i) => i.title)
  return (
    <main className="flex flex-1 flex-col">
      <Hero count={items.length} />

      <section className="border-y bg-fd-card/50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x px-4 md:grid-cols-4 md:px-6">
          {[
            [String(items.length), "registry items"],
            [String(groups.find((g) => g.title === "Blocks")?.items.length ?? 0), "full-screen blocks"],
            ["2", "themes: light and dark"],
            ["RTL", "Arabic ready"],
          ].map(([n, label], i) => (
            <Reveal key={label} delay={i * 0.06} className="flex flex-col items-center gap-1 py-8 text-center">
              <span className="text-3xl font-bold tracking-tight">{n}</span>
              <span className="text-sm text-fd-muted-foreground">{label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <Bento />

      <section aria-label="All components" className="relative overflow-hidden py-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-fd-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-fd-background to-transparent" />
        <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
          {[...names, ...names].map((n, i) => (
            <span key={i} aria-hidden={i >= names.length} className="rounded-full border bg-fd-card px-4 py-2 text-sm font-medium whitespace-nowrap shadow-xs">
              {n}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-20 md:px-6">
        <Reveal className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Mobile app", "miz_design: every app screen and component, from sign up to More, running live.", "/docs/mobile", "See the app"],
            ["Partner dashboard", "@miz/react: every screen and component, live, light and dark.", "/docs/partner", "See the screens"],
            ["Web and mobile, one page", "Each component shows its React and Flutter versions side by side.", "/docs/partner-components", "Browse components"],
            ["App components", "shadcn components you own, installed with the CLI.", "/docs/installation", "Read the docs"],
          ].map(([title, text, href, cta]) => (
            <Link key={title} href={href} className="group flex flex-col gap-2 rounded-3xl border bg-fd-card p-6 transition-colors hover:border-fd-primary/40">
              <span className="text-lg font-semibold">{title}</span>
              <span className="text-sm text-fd-muted-foreground">{text}</span>
              <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-medium text-fd-primary">
                {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </Reveal>
      </section>

      <section className="px-4 pb-24 md:px-6">
        <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1F4E67] via-[#183B4E] to-[#0C1E27] px-6 py-16 text-center text-white">
          <div aria-hidden className="absolute -top-24 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-[#62A9D0]/30 blur-3xl" />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">One system for the app and the dashboard</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-white/75">Install the React package or the Flutter package, and build with the same tokens, components and screens.</p>
          <Link
            href="/docs/installation"
            className="relative mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-[#1F4E67] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Get started <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </section>
    </main>
  )
}

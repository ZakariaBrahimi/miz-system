"use client"

import * as React from "react"
import { AnimatePresence, LayoutGroup, motion } from "motion/react"
import { motion as m } from "@miz/tokens"
import { ExternalLink, Globe, Laptop, Monitor, Moon, Smartphone, Sun } from "lucide-react"

import { cn } from "@/lib/utils"

/* ------------------------------------------------------------------ shared */

/** Follows the docs site's own light/dark class on <html>. */
function useSiteDark() {
  return React.useSyncExternalStore(
    (cb) => {
      const o = new MutationObserver(cb)
      o.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
      return () => o.disconnect()
    },
    () => document.documentElement.classList.contains("dark"),
    () => false
  )
}

function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string; icon?: React.ReactNode; disabled?: boolean; hint?: string }[]
  label: string
}) {
  const id = React.useId()
  return (
    <LayoutGroup id={id}>
      <div role="tablist" aria-label={label} className="flex items-center gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={value === o.value}
            disabled={o.disabled}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-colors",
              value === o.value ? "text-fd-foreground" : "text-fd-muted-foreground hover:text-fd-foreground",
              o.disabled && "cursor-not-allowed opacity-50 hover:text-fd-muted-foreground"
            )}
          >
            {value === o.value && (
              <motion.span layoutId="pill" className="absolute inset-0 rounded-lg border bg-fd-background shadow-xs" transition={m.spring.snappy} />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.icon}
              {o.label}
            </span>
          </button>
        ))}
      </div>
    </LayoutGroup>
  )
}

function IconToggle({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
    >
      {children}
    </button>
  )
}

function Chips({ items, value, onChange }: { items: { id: string; label: string }[]; value: string; onChange: (id: string) => void }) {
  if (items.length < 2) return null
  return (
    <div className="flex gap-1.5 overflow-x-auto border-b px-3 py-2 [scrollbar-width:none]">
      {items.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onChange(s.id)}
          aria-pressed={value === s.id}
          className={cn(
            "h-7 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors",
            value === s.id ? "border-fd-primary bg-fd-primary text-fd-primary-foreground" : "bg-fd-background text-fd-muted-foreground hover:text-fd-foreground"
          )}
        >
          {s.label}
        </button>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------- web (React) */

type Viewport = "fit" | "desktop" | "phone"
const DESKTOP = 1440
const PHONE = 390

export type StoryRef = { id: string; label: string }

/**
 * Live @miz/react example, rendered from the built stories in an isolated frame
 * (its own CSS, so the dashboard styles and the docs styles never mix).
 */
export function StoryPreview({
  stories,
  viewport: initialViewport = "fit",
  height = 420,
}: {
  stories: StoryRef[]
  viewport?: Viewport
  height?: number
}) {
  const siteDark = useSiteDark()
  const [override, setOverride] = React.useState<boolean | null>(null)
  const dark = override ?? siteDark
  const [story, setStory] = React.useState(stories[0]?.id ?? "")
  const [viewport, setViewport] = React.useState<Viewport>(initialViewport)
  const box = React.useRef<HTMLDivElement>(null)
  const frame = React.useRef<HTMLIFrameElement>(null)
  const [boxWidth, setBoxWidth] = React.useState(0)
  const [contentHeight, setContentHeight] = React.useState(height)

  React.useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setBoxWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const src = `/preview/web/iframe.html?id=${story}&viewMode=story&globals=theme:partner;mode:${dark ? "dark" : "light"}`

  // Same origin: size the frame to its content once the story has rendered.
  const onLoad = () => {
    // Whole screens fill their frame, so measuring them would only echo the frame height.
    if (viewport !== "fit") return
    const doc = frame.current?.contentDocument
    if (!doc) return
    const measure = () => {
      const root = doc.getElementById("storybook-root")
      const h = Math.max(root?.scrollHeight ?? 0, doc.body.scrollHeight)
      if (h > 0) setContentHeight(Math.min(Math.max(h, 160), 2400))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(doc.body)
    setTimeout(measure, 600)
  }

  const frameWidth = viewport === "desktop" ? DESKTOP : viewport === "phone" ? PHONE : boxWidth || DESKTOP
  const scale = viewport === "desktop" && boxWidth ? Math.min(1, boxWidth / DESKTOP) : 1
  const shownHeight = viewport === "phone" ? 844 : viewport === "desktop" ? 900 : Math.min(contentHeight, 1600)

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border bg-fd-card shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b bg-fd-muted/40 px-2 py-1.5">
        <Segmented<Viewport>
          label="Viewport"
          value={viewport}
          onChange={setViewport}
          options={[
            { value: "fit", label: "Fit", icon: <Laptop className="size-3.5" /> },
            { value: "desktop", label: "Desktop", icon: <Monitor className="size-3.5" /> },
            { value: "phone", label: "Phone", icon: <Smartphone className="size-3.5" /> },
          ]}
        />
        <div className="ml-auto flex items-center gap-1">
          <IconToggle onClick={() => setOverride(!dark)} label={dark ? "Show light mode" : "Show dark mode"}>
            {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </IconToggle>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            aria-label="Open the example in a new tab"
            title="Open in a new tab"
            className="grid size-8 place-items-center rounded-md text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
          >
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      </div>
      <Chips items={stories} value={story} onChange={setStory} />
      <div ref={box} className={cn("relative overflow-hidden", dark ? "bg-[#0b1220]" : "bg-[#F7F8FA]", viewport === "phone" && "py-6")}>
        <div
          style={{ height: shownHeight * scale, width: viewport === "phone" ? PHONE : "100%" }}
          className={cn("relative mx-auto", viewport === "phone" && "overflow-hidden rounded-[28px] border shadow-lg")}
        >
          <iframe
            ref={frame}
            key={src + viewport}
            src={src}
            title={stories.find((s) => s.id === story)?.label ?? "Example"}
            onLoad={onLoad}
            loading="lazy"
            style={{ width: frameWidth, height: shownHeight, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "0 0" }}
            className="absolute top-0 left-0 block border-0"
          />
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- mobile (Flutter) */

export type UseCaseRef = { path: string; label: string }

/** Live Flutter widget (Widgetbook build, preview mode) in a phone frame. */
export function MobilePreview({ useCases }: { useCases: UseCaseRef[] }) {
  const [path, setPath] = React.useState(useCases[0]?.path ?? "")
  const [missing, setMissing] = React.useState(false)
  const src = `/preview/mobile/index.html#/?path=${encodeURIComponent(path)}&preview`

  React.useEffect(() => {
    let alive = true
    fetch("/preview/mobile/index.html", { method: "HEAD" })
      .then((r) => alive && setMissing(!r.ok))
      .catch(() => alive && setMissing(true))
    return () => {
      alive = false
    }
  }, [])

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border bg-fd-card shadow-sm">
      <Chips items={useCases.map((u) => ({ id: u.path, label: u.label }))} value={path} onChange={setPath} />
      <div className="miz-canvas relative px-2 py-8">
        <div className="relative mx-auto w-full max-w-[409px] rounded-[2.6rem] border bg-fd-background p-2 shadow-[0_30px_80px_-30px_rgba(15,23,42,0.35)] ring-1 ring-black/5 dark:ring-white/10">
          <div className="relative h-[760px] overflow-hidden rounded-[2.1rem] border bg-white">
            {missing ? (
              <div className="grid h-full place-items-center p-8 text-center text-sm text-fd-muted-foreground">
                The Flutter preview is built on deploy. Run <code>pnpm previews</code> with Flutter installed to see it locally.
              </div>
            ) : (
              <iframe key={src} src={src} title={useCases.find((u) => u.path === path)?.label ?? "Flutter preview"} loading="lazy" className="block size-full border-0" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- platforms */

type Platform = "web" | "mobile"
const KEY = "miz-docs-platform"
const EVENT = "miz-docs-platform"

function usePlatform(): [Platform, (p: Platform) => void] {
  const p = React.useSyncExternalStore(
    (cb) => {
      window.addEventListener(EVENT, cb)
      window.addEventListener("storage", cb)
      return () => {
        window.removeEventListener(EVENT, cb)
        window.removeEventListener("storage", cb)
      }
    },
    () => {
      try {
        return (localStorage.getItem(KEY) as Platform) || "web"
      } catch {
        return "web"
      }
    },
    () => "web" as Platform
  )
  const set = (v: Platform) => {
    try {
      localStorage.setItem(KEY, v)
    } catch {}
    window.dispatchEvent(new Event(EVENT))
  }
  return [p === "mobile" ? "mobile" : "web", set]
}

const statusText: Record<string, string> = {
  planned: "Planned: not built yet.",
  "n/a": "Not part of this platform.",
}

/**
 * One example, two platforms. The chosen platform is remembered across pages.
 * `webStatus` / `mobileStatus` explain a missing side ("planned" or "n/a").
 */
export function Platforms({
  web,
  mobile,
  webName,
  mobileName,
  webStatus,
  mobileStatus,
}: {
  web?: React.ReactNode
  mobile?: React.ReactNode
  webName?: string
  mobileName?: string
  webStatus?: string
  mobileStatus?: string
}) {
  const [chosen, setChosen] = usePlatform()
  const has = { web: !!web, mobile: !!mobile }
  const shown: Platform = has[chosen] ? chosen : has.web ? "web" : "mobile"

  return (
    <div className="not-prose my-6">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-fd-muted/40 p-1">
        <Segmented<Platform>
          label="Platform"
          value={shown}
          onChange={setChosen}
          options={[
            { value: "web", label: "Web", icon: <Globe className="size-3.5" />, disabled: !has.web, hint: has.web ? undefined : statusText[webStatus ?? "n/a"] },
            { value: "mobile", label: "Mobile", icon: <Smartphone className="size-3.5" />, disabled: !has.mobile, hint: has.mobile ? undefined : statusText[mobileStatus ?? "n/a"] },
          ]}
        />
        <span className="min-w-0 truncate pe-3 text-xs text-fd-muted-foreground">
          {shown === "web" ? (webName ? <code>{webName}</code> : "React") : mobileName ? <code>{mobileName}</code> : "Flutter"}
          {!has.web && <> · web: {statusText[webStatus ?? "n/a"]}</>}
          {!has.mobile && <> · mobile: {statusText[mobileStatus ?? "n/a"]}</>}
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={shown}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: m.duration.base, ease: m.ease.standard }}
          className="[&>div:first-child]:mt-3"
        >
          {shown === "web" ? web : mobile}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

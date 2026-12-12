import { readFileSync } from "node:fs"
import { join } from "node:path"
import { themes, tokens } from "@miz/tokens"

import { MotionPlayground, Swatch } from "./foundations-client"

const scales = ["primary", "secondary", "gray", "success", "error", "warning"] as const

/** Every palette color from @miz/tokens. Click a swatch to copy its hex. */
export function ColorPalette() {
  return (
    <div className="not-prose my-6 flex flex-col gap-6">
      {scales.map((scale) => (
        <div key={scale}>
          <div className="mb-2 flex items-baseline justify-between">
            <p className="font-semibold capitalize">{scale}</p>
            <code className="text-xs text-fd-muted-foreground">color.{scale}.*</code>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {Object.entries(tokens.color[scale]).map(([step, hex], i) => (
              <Swatch key={step} name={step} hex={hex as string} index={i} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function readTheme() {
  const css = readFileSync(join(/*turbopackIgnore: true*/ process.cwd(), "app/miz-theme.css"), "utf8")
  const block = (selector: string) => {
    const body = css.split(`${selector} {`)[1]?.split("}")[0] ?? ""
    return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
  }
  return { light: block(":root"), dark: block(".dark") }
}

const roles: [string, string][] = [
  ["background", "Page background"],
  ["foreground", "Main text"],
  ["primary", "Main actions, links, focus"],
  ["secondary", "Soft brand fills, selected rows"],
  ["muted", "Subtle fills, disabled"],
  ["muted-foreground", "Secondary text"],
  ["accent", "Hover fills"],
  ["destructive", "Errors and destructive actions"],
  ["success", "Success states"],
  ["warning", "Warning fills"],
  ["border", "Borders and dividers"],
  ["ring", "Focus ring"],
]

/** Theme roles (shadcn variable names) in light and dark, read from the generated theme CSS. */
export function ThemeColors() {
  const { light, dark } = readTheme()
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border">
      <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b bg-fd-muted/50 px-4 py-2 text-xs font-medium text-fd-muted-foreground sm:grid-cols-[1.2fr_1.5fr_auto_auto]">
        <span>Variable</span>
        <span className="hidden sm:block">Use it for</span>
        <span className="w-24 text-center">Light</span>
        <span className="w-24 text-center">Dark</span>
      </div>
      {roles.map(([name, use]) => (
        <div
          key={name}
          className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-b px-4 py-2.5 last:border-0 sm:grid-cols-[1.2fr_1.5fr_auto_auto]"
        >
          <code className="text-[13px] font-medium">--{name}</code>
          <span className="hidden text-sm text-fd-muted-foreground sm:block">{use}</span>
          {[light[name], dark[name]].map((hex, i) => (
            <span key={i} className="flex w-24 items-center gap-2">
              <span className="size-6 shrink-0 rounded-md border shadow-xs" style={{ background: hex }} />
              <code className="text-[11px] text-fd-muted-foreground">{hex}</code>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Type scale of the app theme. */
export function TypeScale() {
  const entries = Object.entries(themes.app.typography) as [string, { fontSize: string; lineHeight: string; fontWeight: number }][]
  return (
    <div className="not-prose my-6 divide-y overflow-hidden rounded-2xl border">
      {entries.map(([name, t]) => (
        <div key={name} className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-baseline sm:gap-6">
          <div className="w-32 shrink-0">
            <code className="text-[13px] font-semibold">{name}</code>
            <p className="text-xs text-fd-muted-foreground">
              {t.fontSize} / {t.lineHeight} · {t.fontWeight}
            </p>
          </div>
          <p
            className="min-w-0 truncate"
            style={{ fontSize: `min(${t.fontSize}, 9vw)`, lineHeight: t.lineHeight, fontWeight: t.fontWeight }}
          >
            {name.startsWith("h") ? "Send money home" : "Top up your wallet from any Edahabia or CIB card."}
          </p>
        </div>
      ))}
      <div className="flex flex-col gap-1 px-4 py-4 sm:flex-row sm:items-baseline sm:gap-6" dir="rtl">
        <div className="w-32 shrink-0 text-left" dir="ltr">
          <code className="text-[13px] font-semibold">Arabic</code>
          <p className="text-xs text-fd-muted-foreground">IBM Plex Sans Arabic</p>
        </div>
        <p className="text-2xl font-semibold" style={{ fontFamily: "var(--font-arabic)" }}>
          أرسل المال إلى عائلتك
        </p>
      </div>
    </div>
  )
}

export function SpacingScale() {
  return (
    <div className="not-prose my-6 flex flex-col gap-2 rounded-2xl border p-4">
      {Object.entries(tokens.spacing).map(([name, px]) => (
        <div key={name} className="flex items-center gap-4">
          <code className="w-20 shrink-0 text-[13px]">spacing.{name}</code>
          <span className="w-12 shrink-0 text-xs text-fd-muted-foreground">{px}</span>
          <span className="h-3 rounded-full bg-gradient-to-r from-primary/70 to-primary" style={{ width: px }} />
        </div>
      ))}
    </div>
  )
}

export function RadiusScale() {
  return (
    <div className="not-prose my-6 grid grid-cols-3 gap-4 sm:grid-cols-6">
      {Object.entries(tokens.radius).map(([name, px]) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <div className="size-16 border-2 border-primary bg-secondary" style={{ borderRadius: px }} />
          <code className="text-[13px]">{name}</code>
          <span className="text-xs text-fd-muted-foreground">{px}</span>
        </div>
      ))}
    </div>
  )
}

export function ShadowScale() {
  return (
    <div className="not-prose my-6 grid grid-cols-2 gap-6 rounded-2xl bg-fd-muted/40 p-6 sm:grid-cols-4">
      {Object.entries(tokens.shadow).map(([name, s]) => (
        <div
          key={name}
          className="grid h-24 place-items-center rounded-xl bg-white text-slate-900"
          style={{ boxShadow: `${s.offsetX} ${s.offsetY} ${s.blur} ${s.spread} ${s.color}` }}
        >
          <code className="text-[13px] font-semibold">shadow.{name}</code>
        </div>
      ))}
    </div>
  )
}

export function MotionTokens() {
  return <MotionPlayground />
}

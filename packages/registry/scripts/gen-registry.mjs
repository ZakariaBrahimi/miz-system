// Generates registry.json from the design tokens, so the shadcn theme always matches @miz/tokens.
// Run: node scripts/gen-registry.mjs   (the `build` script does this before `shadcn build`)
import { writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { tokens, themes } from "@miz/tokens"

const c = tokens.color
const font = (list) => list.map((f) => (f.includes(" ") ? `"${f}"` : f)).join(", ")

const light = {
  background: c.white,
  foreground: c.gray[900],
  card: c.white,
  "card-foreground": c.gray[900],
  popover: c.white,
  "popover-foreground": c.gray[900],
  primary: c.primary[600],
  "primary-foreground": c.white,
  secondary: c.primary[50],
  "secondary-foreground": c.primary[600],
  muted: c.gray[100],
  "muted-foreground": c.gray[500],
  accent: c.gray[50],
  "accent-foreground": c.gray[900],
  destructive: c.error[500],
  border: c.gray[200],
  input: c.gray[200],
  ring: c.primary[400],
  success: c.success[500],
  "success-foreground": c.white,
  warning: c.warning[50],
  "warning-foreground": c.warning[700],
}

// Dark mode is derived from the same scales. Not yet reviewed by design.
const dark = {
  background: c.gray[900],
  foreground: c.gray[50],
  card: c.primary[900],
  "card-foreground": c.gray[50],
  popover: c.primary[900],
  "popover-foreground": c.gray[50],
  primary: c.primary[400],
  "primary-foreground": c.primary[900],
  secondary: c.primary[800],
  "secondary-foreground": c.primary[50],
  muted: c.gray[800],
  "muted-foreground": c.gray[400],
  accent: c.gray[800],
  "accent-foreground": c.gray[50],
  destructive: c.error[500],
  border: c.gray[700],
  input: c.gray[700],
  ring: c.primary[300],
  success: c.success[500],
  "success-foreground": c.white,
  warning: c.warning[700],
  "warning-foreground": c.warning[50],
}

// Shake animation used by otp-input and pin-pad (each item carries it so it installs standalone).
const shake = {
  cssVars: { theme: { "animate-miz-shake": "miz-shake 0.4s ease-in-out" } },
  css: {
    "@keyframes miz-shake": {
      "0%, 100%": { transform: "translateX(0)" },
      "20%, 60%": { transform: "translateX(-6px)" },
      "40%, 80%": { transform: "translateX(6px)" },
    },
  },
}

const deps = {
  utils: "utils", // shadcn's own lib/utils (cn)
  format: "@miz/format-dzd",
}

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "miz",
  homepage: "https://miz-system-react.vercel.app",
  items: [
    {
      name: "miz-theme",
      type: "registry:theme",
      title: "Mizaniya theme",
      description: "Mizaniya Pay colors, radius and font as shadcn CSS variables (light + dark).",
      cssVars: {
        theme: {
          "font-sans": font(themes.app.font.family.sans),
          "color-success": "var(--success)",
          "color-success-foreground": "var(--success-foreground)",
          "color-warning": "var(--warning)",
          "color-warning-foreground": "var(--warning-foreground)",
        },
        light: { radius: "0.625rem", ...light },
        dark,
      },
    },
    {
      name: "format-dzd",
      type: "registry:lib",
      title: "formatDZD",
      description: "One way to show money: 7,560.00 DZD. Plus helpers for amount fields.",
      files: [{ path: "registry/miz/lib/format-dzd.ts", type: "registry:lib" }],
    },
    {
      name: "button",
      type: "registry:ui",
      title: "Button",
      description: "shadcn Button with Mizaniya styles, a success variant, block width and a loading state.",
      dependencies: ["radix-ui", "class-variance-authority", "lucide-react"],
      registryDependencies: [deps.utils],
      files: [{ path: "registry/miz/ui/button.tsx", type: "registry:ui" }],
    },
    {
      name: "input",
      type: "registry:ui",
      title: "Input",
      description: "48px text field with focus and error styles.",
      registryDependencies: [deps.utils],
      files: [{ path: "registry/miz/ui/input.tsx", type: "registry:ui" }],
    },
    {
      name: "sheet",
      type: "registry:ui",
      title: "Sheet",
      description: "Bottom sheet by default, with grab handle and safe-area padding.",
      dependencies: ["radix-ui", "lucide-react"],
      registryDependencies: [deps.utils],
      files: [{ path: "registry/miz/ui/sheet.tsx", type: "registry:ui" }],
    },
    {
      name: "amount-input",
      type: "registry:ui",
      title: "Amount input",
      description: "Large DZD amount field with live formatting, quick-pick chips, min/max check and balance.",
      registryDependencies: [deps.utils, deps.format],
      files: [{ path: "registry/miz/ui/amount-input.tsx", type: "registry:ui" }],
    },
    {
      name: "otp-input",
      type: "registry:ui",
      title: "OTP input",
      description: "SMS / PIN code boxes with SMS auto-fill, auto-submit on the last digit and error shake.",
      dependencies: ["input-otp"],
      registryDependencies: [deps.utils],
      files: [{ path: "registry/miz/ui/otp-input.tsx", type: "registry:ui" }],
      ...shake,
    },
    {
      name: "money-summary",
      type: "registry:ui",
      title: "Money summary",
      description: "Amount, fee and total card shown before a payment. A fee of 0 shows Free.",
      registryDependencies: [deps.utils, deps.format],
      files: [{ path: "registry/miz/ui/money-summary.tsx", type: "registry:ui" }],
    },
    ui("card", "Card", "16px-corner section card with header, action slot, content and footer."),
    ui("badge", "Badge", "Status pill with success, warning and destructive tones.", ["radix-ui", "class-variance-authority"]),
    ui("tabs", "Tabs", "Full-width segmented tabs (white active pill on a muted track).", ["radix-ui"]),
    ui("sonner", "Toaster", "Toasts with Mizaniya icons and colors. No next-themes needed.", ["sonner", "lucide-react"]),
    ui("switch", "Switch", "On/off toggle, RTL aware.", ["radix-ui"]),
    ui("checkbox", "Checkbox", "20px touch-friendly checkbox with indeterminate state.", ["radix-ui", "lucide-react"]),
    ui("select", "Select", "48px dropdown matching Input.", ["radix-ui", "lucide-react"]),
    ui("dialog", "Dialog", "Centered confirmation dialog; footer buttons stack on mobile.", ["radix-ui", "lucide-react"]),
    ui("skeleton", "Skeleton", "Loading placeholder that respects reduced motion."),
    ui("card-row", "Card row", "Saved card with card art, masked number, bank, badge; selectable or with an action.", ["lucide-react"]),
    { ...ui("pin-pad", "PIN pad", "PIN dots + on-screen number pad, auto-submit, error shake, optional biometrics.", ["lucide-react"]), ...shake },
    ui("cvv-input", "CVV input", "3 masked boxes with a hint showing where the CVV is printed.", undefined, ["@miz/otp-input"]),
    ui("status-sheet", "Status sheet", "Success / failure / warning bottom sheet with up to two actions.", ["lucide-react"], ["@miz/sheet", "@miz/button"]),
    ui("processing-steps", "Processing steps", "Spinner, title and a live checklist while a payment is confirmed.", ["lucide-react"]),
    ui("transaction-receipt", "Transaction receipt", "Status, headline, details with copy, amount / fee / total, action slot.", ["lucide-react"], [deps.format]),
    block("change-card-sheet", "Change card sheet", "Bottom sheet listing saved cards; tap selects and closes; Add a new card.", ["@miz/sheet", "@miz/card-row", "@miz/badge", "@miz/button"]),
    block("add-card-form", "Add card form", "Bank, card number (grouped), name, expiry MM/YY, save toggle, validation.", ["@miz/input", "@miz/select", "@miz/switch", "@miz/badge", "@miz/button"]),
    block("topup-amount", "Top up · amount", "Amount, pay-with card or empty state, fee + total, terms, amount button.", ["@miz/amount-input", "@miz/card-row", "@miz/money-summary", "@miz/button", deps.format, "@miz/change-card-sheet"]),
    block("topup-flow", "Top up by card · full flow", "Amount → CVV → SMS (auto-submit) → processing → receipt, with change card, add card and failure handling.", ["@miz/topup-amount", "@miz/change-card-sheet", "@miz/add-card-form", "@miz/cvv-input", "@miz/otp-input", "@miz/processing-steps", "@miz/status-sheet", "@miz/transaction-receipt", "@miz/sheet", "@miz/button", deps.format]),
    block("send-money-review", "Send money · review + PIN", "Recipient, amount, purpose, fee, total, balance after, then PIN sheet with auto-submit.", ["@miz/money-summary", "@miz/pin-pad", "@miz/sheet", "@miz/button", deps.format]),
  ],
}

function block(name, title, description, registryDependencies) {
  return {
    name,
    type: "registry:block",
    title,
    description,
    categories: ["payments"],
    dependencies: ["lucide-react"],
    registryDependencies,
    files: [{ path: `registry/miz/components/${name}.tsx`, type: "registry:component" }],
  }
}

function ui(name, title, description, dependencies, extraRegistryDeps = []) {
  return {
    name,
    type: "registry:ui",
    title,
    description,
    ...(dependencies ? { dependencies } : {}),
    registryDependencies: [deps.utils, ...extraRegistryDeps],
    files: [{ path: `registry/miz/ui/${name}.tsx`, type: "registry:ui" }],
  }
}

const out = fileURLToPath(new URL("../registry.json", import.meta.url))
writeFileSync(out, JSON.stringify(registry, null, 2) + "\n")
console.log(`registry.json: ${registry.items.length} items`)

// The docs site uses the same theme as apps get from `shadcn add @miz/miz-theme`.
const theme = registry.items[0].cssVars
const shadcnColors = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "border", "input", "ring",
]
const vars = (obj, indent = "  ") => Object.entries(obj).map(([k, v]) => `${indent}--${k}: ${v};`).join("\n")
const keyframes = Object.entries(shake.css["@keyframes miz-shake"])
  .map(([at, rule]) => `  ${at} { ${Object.entries(rule).map(([k, v]) => `${k}: ${v};`).join(" ")} }`)
  .join("\n")
const css = `/* Generated by scripts/gen-registry.mjs from @miz/tokens. Do not edit. */

@theme inline {
${vars(Object.fromEntries(shadcnColors.map((n) => [`color-${n}`, `var(--${n})`])))}
${vars(theme.theme)}
${vars(shake.cssVars.theme)}
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
  --radius-2xl: calc(var(--radius) * 1.8);
  --radius-3xl: calc(var(--radius) * 2.2);
}

@keyframes miz-shake {
${keyframes}
}

:root {
${vars(theme.light)}
}

.dark {
${vars(theme.dark)}
}
`
writeFileSync(fileURLToPath(new URL("../app/miz-theme.css", import.meta.url)), css)

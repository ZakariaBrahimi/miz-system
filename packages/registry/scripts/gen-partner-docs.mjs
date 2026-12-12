// Writes the "Partner dashboard" docs pages (content/docs/partner, content/docs/partner-components)
// from the @miz/react catalog (packages/react/src/docs/catalog.ts) and its stories.
// Run after adding a component or a story:
//   pnpm --filter @miz/react build-storybook && node --experimental-strip-types scripts/gen-partner-docs.mjs
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const root = join(here, "..")
const react = join(root, "../react")
const { catalog } = await import(join(react, "src/docs/catalog.ts"))
const index = JSON.parse(readFileSync(join(react, "storybook-static/index.json"), "utf8")).entries

const story = (id) => {
  const e = index[id]
  if (!e) throw new Error(`Unknown story ${id}: rebuild Storybook or fix the id`)
  return { id, label: e.name }
}

/** Catalog id → stories that show it (web) and Widgetbook use cases (mobile). */
const S = {
  button: ["components-actions-button--all-variants", "components-actions-button--sizes", "components-actions-button--loading-and-success", "components-actions-button--playground"],
  "icon-button": ["components-actions-icon-button--playground", "components-actions-icon-button--row-actions"],
  input: ["components-forms-text-input--states", "components-forms-text-input--validation-shake", "components-forms-text-input--playground"],
  select: ["components-forms-select--field", "components-forms-select--toolbar"],
  checkbox: ["components-forms-checkbox--states", "components-forms-checkbox--playground"],
  switch: ["components-forms-switch--playground", "components-forms-switch--disabled"],
  badge: ["components-data-display-status-badge--all-statuses", "components-data-display-status-badge--cross-fade"],
  avatar: ["components-data-display-avatar--sizes", "components-data-display-avatar--playground"],
  "data-table": ["dashboard-data-table--default", "dashboard-data-table--loading", "dashboard-data-table--empty"],
  pagination: ["dashboard-pagination--short", "dashboard-pagination--long"],
  balance: ["dashboard-top-bar--balance"],
  tabs: ["components-navigation-tabs-segmented-control--underline", "components-navigation-tabs-segmented-control--segmented"],
  "bottom-nav": ["partner-new-version-sections--withdrawals"],
  sidebar: ["dashboard-sidebar--default"],
  "top-bar": ["dashboard-top-bar--default", "dashboard-top-bar--balance"],
  "command-palette": ["dashboard-command-palette--default"],
  "filter-bar": ["components-forms-filter-bar--default"],
  modal: ["components-overlays-modal-confirm--dialog", "components-overlays-modal-confirm--confirm"],
  tooltip: ["components-overlays-tooltip--playground"],
  toast: ["components-feedback-toast--tones"],
  loading: ["components-feedback-spinner-skeleton--spinner-dots", "components-feedback-spinner-skeleton--skeleton-lines"],
  result: ["components-feedback-success-failure--both", "components-feedback-success-failure--playground"],
  "empty-state": ["components-feedback-empty-state--playground"],
  "animated-icon": ["components-feedback-animated-icon--presets"],
  "app-shell": ["dashboard-app-shell-page-header--header", "dashboard-app-shell-page-header--plan"],
  logo: ["dashboard-app-shell-page-header--logos"],
  "dashboard-card": ["partner-new-version-components--payment-volume-chart"],
  "kpi-card": ["partner-new-version-components--kpi-cards"],
  sparkline: ["partner-new-version-components--kpi-cards"],
  "stat-card": ["partner-new-version-components--stat-cards"],
  "balance-card": ["partner-new-version-components--balance"],
  "period-picker": ["partner-new-version-components--period"],
  "area-chart": ["partner-new-version-components--payment-volume-chart"],
  "donut-chart": ["partner-new-version-components--payment-methods"],
  "attention-list": ["partner-new-version-components--needs-attention"],
  "recent-operations": ["partner-new-version-components--operations"],
  "transaction-tags": ["partner-new-version-components--tags"],
  "row-actions": ["partner-new-version-components--actions"],
  "filter-dropdown": ["partner-new-version-components--filters"],
  "date-range-picker": ["partner-new-version-components--filters"],
  "transaction-summary-banner": ["partner-new-version-components--summary-banner"],
  "color-mode": ["partner-new-version-sections--users"],
  "live-updates": ["partner-new-version-pages--transactions", "partner-new-version-pages--dashboard"],
  "export-menu": ["partner-new-version-pages--transactions"],
  illustration: ["partner-new-version-sections--payment-links-empty", "partner-new-version-pages--failed-to-load", "partner-new-version-pages--offline"],
  "page-skeleton": ["partner-new-version-pages--dashboard-loading", "partner-new-version-pages--transactions-loading"],
  "qr-code": ["partner-new-version-sections--static-qr-code"],
  "bar-chart": ["partner-new-version-sections--static-qr-code"],
  "detail-hero": ["partner-new-version-sections--vtpe-detail", "partner-new-version-sections--static-qr-code"],
  "activity-list": ["partner-new-version-sections--vtpe-detail"],
  "plan-billing": ["partner-new-version-sections--plan-billing-overview", "partner-new-version-sections--plan-billing-plans"],
  "more-menu": ["partner-new-version-sections--users"],
  "access-bits": ["partner-new-version-sections--api-keys", "partner-new-version-sections--users"],
}
/** Whole-page stories need room: render them at desktop width. Bottom nav only shows on phones. */
const viewportOf = (id, ids) =>
  id === "bottom-nav" ? "phone" : ids.some((s) => /--(dashboard|transactions|users|vtpe|static|payment-links|withdrawals|api-keys|plan|failed|offline)/.test(s) && s.startsWith("partner-new-version-")) ? "desktop" : "fit"

const home = [
  { path: "screens/home/home-(kyc-level-0)", label: "Home" },
  { path: "screens/home/home-(arabic,-rtl)", label: "Home (Arabic, RTL)" },
]
const M = {
  button: [{ path: "components/button/variants", label: "Variants" }, { path: "components/button/playground", label: "Playground" }],
  input: [{ path: "components/text-field/states", label: "States" }],
  otp: [{ path: "components/otp/entry", label: "Entry" }, { path: "components/otp/error", label: "Error" }],
  keypad: [{ path: "components/pin-&-keypad/pin", label: "PIN" }],
  badge: [{ path: "components/status-badge/tones", label: "Tones" }],
  loading: [{ path: "components/feedback/spinner", label: "Spinner" }, { path: "components/feedback/skeleton", label: "Skeleton" }],
  result: [{ path: "components/feedback/result-marks", label: "Result marks" }],
  balance: home,
  "quick-action": home,
  "transaction-tile": home,
  "bottom-nav": [
    { path: "screens/activity/transactions", label: "Activity" },
    { path: "screens/home-(new)/kyc-required", label: "Home" },
    ...home,
  ],
  "icon-button": [{ path: "app-components/notification-bell/states", label: "Notification bell" }, { path: "app-components/app-bar/variants", label: "App bars" }],
  select: [{ path: "app-components/form-fields/date,-select,-choice,-consent,-copy", label: "Select & choice" }],
  avatar: [{ path: "app-components/avatar/variants", label: "Variants" }],
  tabs: [
    { path: "app-components/tabs/segmented", label: "Segmented" },
    { path: "app-components/tabs/underline", label: "Underline" },
    { path: "app-components/tabs/filter-chips", label: "Filter chips" },
  ],
  "empty-state": [{ path: "app-components/empty-state/empty", label: "Empty" }, { path: "app-components/empty-state/error", label: "Error" }],
  logo: [{ path: "app-components/logo/sizes", label: "Sizes" }],
  stepper: [{ path: "app-components/step-ring/progress", label: "Step ring" }, { path: "screens/sign-up/phone-number", label: "Sign up" }],
  "date-input": [{ path: "app-components/form-fields/date,-select,-choice,-consent,-copy", label: "Date field" }],
  "kyc-upload": [{ path: "app-components/document-capture/states", label: "States" }, { path: "screens/kyc/upload-id-card", label: "KYC screen" }],
  receipt: [{ path: "payment-components/transaction-receipt/success", label: "Success" }],
  "amount-suggestions": [{ path: "app-components/amount-suggestions/default", label: "Default" }],
  modal: [{ path: "payment-blocks/change-card-sheet/open", label: "Bottom sheet" }, { path: "app-components/request-sheets/approve,-fingerprint,-filter", label: "Request sheets" }],
}

const screens = [
  ["dashboard", "Dashboard", "Balance, KPIs, payment volume with period compare and zoom, payment methods, recent operations and what needs attention. Live updates on.", ["partner-new-version-pages--dashboard"], ["balance-card", "kpi-card", "area-chart", "donut-chart", "recent-operations", "attention-list", "period-picker", "live-updates"]],
  ["transactions", "Transactions", "Filters, date range, export and a live table where new payments wait behind a pill instead of pushing rows down.", ["partner-new-version-pages--transactions"], ["stat-card", "filter-dropdown", "date-range-picker", "export-menu", "live-updates", "transaction-tags", "row-actions"]],
  ["users", "Users", "Team members with roles and status, row menus, delete confirmation and pagination.", ["partner-new-version-sections--users"], ["access-bits", "more-menu", "data-table", "filter-bar", "modal"]],
  ["vtpe", "V-TPE", "Virtual terminals: the list with quota left, and one terminal's overview with its latest payments and top QR codes.", ["partner-new-version-sections--vtpe-management", "partner-new-version-sections--vtpe-detail"], ["stat-card", "detail-hero", "activity-list", "row-actions"]],
  ["qr-codes", "QR codes", "A static QR code: facts, received per day, and the code itself to share or download.", ["partner-new-version-sections--static-qr-code"], ["qr-code", "bar-chart", "detail-hero"]],
  ["payment-links", "Payment links", "Generate, share and track payment links; the empty state shows before the first one.", ["partner-new-version-sections--payment-links", "partner-new-version-sections--payment-links-empty"], ["qr-code", "illustration", "data-table"]],
  ["withdrawals", "Withdrawals", "Request a withdrawal, see what is on its way and how many requests the plan has left this month.", ["partner-new-version-sections--withdrawals"], ["balance-card", "plan-billing", "bottom-nav"]],
  ["api-keys", "API keys", "Technical workspace: keys masked by default, revealed on request and hidden again after 30 seconds.", ["partner-new-version-sections--api-keys"], ["access-bits"]],
  ["plan-billing", "Plan & billing", "Current plan, usage against limits, invoices, and the plans to switch to (monthly or yearly).", ["partner-new-version-sections--plan-billing-overview", "partner-new-version-sections--plan-billing-plans"], ["plan-billing", "data-table"]],
  ["states", "Loading & errors", "Full-page skeletons while data loads, and illustrated pages when it fails or the connection drops.", ["partner-new-version-pages--dashboard-loading", "partner-new-version-pages--transactions-loading", "partner-new-version-pages--failed-to-load", "partner-new-version-pages--offline"], ["page-skeleton", "illustration"]],
]

const esc = (s) => s.replace(/"/g, '\\"')
const jsx = (v) => JSON.stringify(v)
const byId = Object.fromEntries(catalog.map((c) => [c.id, c]))
const repoFile = (pkg, f) => `https://github.com/ZakariaBrahimi/miz-system/blob/main/packages/${pkg}/${f}`

const pagesDir = join(root, "content/docs/partner")
const compDir = join(root, "content/docs/partner-components")
for (const d of [pagesDir, compDir]) {
  rmSync(d, { recursive: true, force: true })
  mkdirSync(d, { recursive: true })
}

// Components: every catalog entry that exists on at least one platform.
const docs = catalog.filter((c) => ["stable", "beta"].includes(c.react.status) || ["stable", "beta"].includes(c.flutter.status))
const order = ["Actions", "Forms", "Data display", "Money", "Feedback", "Overlays", "Navigation", "Layout", "Brand"]
docs.sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name))

for (const c of docs) {
  const web = ["stable", "beta"].includes(c.react.status) && S[c.id] ? S[c.id].map(story) : null
  const mob = ["stable", "beta"].includes(c.flutter.status) ? M[c.id] ?? [] : null
  const props = [
    web && `web={<StoryPreview stories={${jsx(web)}} viewport="${viewportOf(c.id, S[c.id])}" />}`,
    web && c.react.exports?.length && `webName="${esc(c.react.exports[0])}"`,
    !web && `webStatus="${c.react.status}"`,
    mob &&
      (mob.length
        ? `mobile={<MobilePreview useCases={${jsx(mob)}} />}`
        : `mobile={<MobileNote widget="${esc(c.flutter.widgets?.[0] ?? "")}" />}`),
    mob && c.flutter.widgets?.length && `mobileName="${esc(c.flutter.widgets[0])}"`,
    !mob && `mobileStatus="${c.flutter.status}"`,
  ].filter(Boolean)

  const usage = []
  if (web && c.react.usage) usage.push(`<Tab value="React">\n\n\`\`\`tsx\nimport { ${(c.react.exports ?? []).join(", ")} } from "@miz/react"\n\n${c.react.usage}\n\`\`\`\n\n</Tab>`)
  if (mob && c.flutter.usage) usage.push(`<Tab value="Flutter">\n\n\`\`\`dart\nimport 'package:miz_design/miz_design.dart';\n\n${c.flutter.usage}\n\`\`\`\n\n</Tab>`)
  const tabs = usage.length ? `## Usage\n\n<Tabs items={${jsx(usage.map((u) => u.match(/value="(\w+)"/)[1]))}} groupId="platform" persist>\n\n${usage.join("\n\n")}\n\n</Tabs>\n` : ""

  const rows = []
  if (web) rows.push(`| Web | \`@miz/react\` | ${(c.react.exports ?? []).map((e) => `\`${e}\``).join(", ")} | ${(c.react.files ?? []).map((f) => `[${f}](${repoFile("react", `src/components/${f}`)})`).join(", ")} | ${c.react.status} |`)
  else rows.push(`| Web | — | — | — | ${c.react.status} |`)
  if (mob) rows.push(`| Mobile | \`miz_design\` | ${(c.flutter.widgets ?? []).map((e) => `\`${e}\``).join(", ")} | ${(c.flutter.files ?? []).map((f) => `[${f}](${repoFile("flutter", `lib/src/widgets/${f}`)})`).join(", ")} | ${c.flutter.status} |`)
  else rows.push(`| Mobile | — | — | — | ${c.flutter.status} |`)

  const body = `---
title: "${esc(c.name)}"
description: "${esc(c.description)}"
---

{/* Generated by scripts/gen-partner-docs.mjs from packages/react/src/docs/catalog.ts. Edit the catalog, then regenerate. */}

<Platforms ${props.join(" ")} />

${tabs}
## Platforms

| Platform | Package | Exports | Source | Status |
| --- | --- | --- | --- | --- |
${rows.join("\n")}
`
  writeFileSync(join(compDir, `${c.id}.mdx`), body)
}

writeFileSync(
  join(compDir, "index.mdx"),
  `---
title: Overview
description: Every partner dashboard component, on web and on mobile.
---

Each page shows the component live on both platforms: pick **Web** or **Mobile** above the example (the choice follows you from page to page). Parts that only exist on one platform say so.

<PartnerIndex />
`
)
const platformsOf = (c) =>
  [["stable", "beta"].includes(c.react.status) && S[c.id] && "Web", ["stable", "beta"].includes(c.flutter.status) && "Mobile"].filter(Boolean).join(" + ")
writeFileSync(
  join(root, "docs/partner-index.json"),
  JSON.stringify(
    docs.map((c) => ({ name: c.id, title: c.name, description: c.description, href: `/docs/partner-components/${c.id}`, tag: `${c.category} · ${platformsOf(c)}` })),
    null,
    2
  ) + "\n"
)
writeFileSync(join(compDir, "meta.json"), JSON.stringify({ title: "Partner components", pages: ["index", ...docs.map((c) => c.id)] }, null, 2) + "\n")

// Screens.
for (const [slug, title, description, ids, parts] of screens) {
  const links = parts.map((p) => `[${byId[p].name}](/docs/partner-components/${p})`).join(" · ")
  writeFileSync(
    join(pagesDir, `${slug}.mdx`),
    `---
title: "${esc(title)}"
description: "${esc(description)}"
full: true
---

{/* Generated by scripts/gen-partner-docs.mjs. */}

<StoryPreview stories={${jsx(ids.map(story))}} viewport="desktop" />

**Built with:** ${links}

Switch **Phone** above the example to see the mobile web layout (bottom navigation, stacked cards), and the moon to see dark mode.
`
  )
}
writeFileSync(
  join(pagesDir, "index.mdx"),
  `---
title: Overview
description: The partner dashboard (Mizaniya Pay New Version), screen by screen.
---

Full screens built from \`@miz/react\`, live. Each one works from a phone (bottom navigation, stacked layout) to a wide desktop, in light and dark mode.

<Cards>
${screens.map(([slug, title, description]) => `  <Card title="${esc(title)}" href="/docs/partner/${slug}">${description}</Card>`).join("\n")}
</Cards>

## Install

\`@miz/react\` is private, on GitHub Packages. See [Installation](/docs/installation#partner-dashboard-react).

\`\`\`tsx
import "@miz/react/styles.css"
import { AppShell, TopBar, Sidebar, BottomNav } from "@miz/react"
\`\`\`
`
)
writeFileSync(join(pagesDir, "meta.json"), JSON.stringify({ title: "Partner dashboard", pages: ["index", ...screens.map((s) => s[0])] }, null, 2) + "\n")

console.log(`partner docs: ${screens.length} screens, ${docs.length} components`)

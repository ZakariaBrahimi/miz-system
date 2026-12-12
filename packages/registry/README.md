# @miz/registry: Mizaniya UI, the shadcn way

Copy-paste components for Mizaniya Pay web apps. You don't install a package. The shadcn CLI copies each component's source into your app (`components/ui/…`), already styled with Mizaniya tokens. You own that code and can change it.

The registry is **private**: every request needs a token.

## Use it in an app

1. Set up shadcn once (Next.js, Vite… with Tailwind v4):
   ```bash
   npx shadcn@latest init
   ```
2. Add the Mizaniya registry to `components.json`:
   ```json
   "registries": {
     "@miz": {
       "url": "https://<registry-domain>/r/{name}.json",
       "headers": { "Authorization": "Bearer ${MIZ_REGISTRY_TOKEN}" }
     }
   }
   ```
3. Put the token in `.env.local` (never commit it):
   ```bash
   MIZ_REGISTRY_TOKEN=…
   ```
4. Add the theme, then any component:
   ```bash
   npx shadcn@latest add @miz/miz-theme
   npx shadcn@latest add @miz/amount-input @miz/otp-input @miz/money-summary
   ```

**Use a Radix style.** Our components are built on Radix UI. In `components.json`, pick a Radix-based `style` such as `new-york`. With a Base UI style (`base-*`), the CLI rewrites `asChild` to `render` on install. Registry source avoids `asChild` on JSX elements for this reason, and a test enforces it.

The theme maps Mizaniya colors onto shadcn's variables (`--primary`, `--muted`, `--destructive`…). That means regular shadcn components you add from the official registry also look like Mizaniya.

**Font:** the theme sets `font-sans` to Satoshi (with IBM Plex Sans Arabic for Arabic). Satoshi isn't on Google Fonts, so self-host it with `next/font/local`.

## Components

| Name | What it is |
|---|---|
| `miz-theme` | Colors, radius (8px controls), font, success + warning colors. Light and dark (dark not yet reviewed by design). |
| `format-dzd` | `formatDZD(7560)` → `7,560.00 DZD`, plus helpers for amount fields. |
| `button` | shadcn Button plus a `success` variant, `block` width, `loading` state, 48px `lg` size. |
| `input` | 48px field with focus and `aria-invalid` error styles. |
| `sheet` | Bottom sheet by default, with grab handle and safe-area padding. On screens 640px and wider it is 448px wide and centered. `hideClose` for processing states. |
| `amount-input` | Big DZD amount, formats while typing, quick-pick chips, min/max message, available balance. |
| `otp-input` | 6 boxes, SMS auto-fill, `onComplete` fires on the last digit (auto-submit), error shake, `masked` for PIN/CVV. |
| `money-summary` | Amount / fee / total card. A fee of 0 shows "Free". |
| `card` | 16px-corner section card: header, title, description, action slot (e.g. "Change"), content, footer. |
| `badge` | Status pill: default, secondary, success, warning, destructive, outline. |
| `tabs` | Full-width segmented tabs (white active pill on a muted track). |
| `sonner` | `<Toaster />` + `toast.success()`. Top-center, Mizaniya icons, no next-themes needed. |
| `switch` | On/off toggle, RTL aware. |
| `checkbox` | 20px touch-friendly checkbox with indeterminate state. |
| `select` | 48px dropdown matching Input. |
| `dialog` | Centered confirmation; footer buttons stack full-width on mobile (main action on top). |
| `skeleton` | Loading placeholder; stops animating with reduced motion. |
| `card-row` | Saved card: card art, `Edahabia •••• 2378`, bank, badge. `action` for "Change", or `onSelect` + `selected` for the change-card list. Only `last4` is accepted, never the full number. |
| `pin-pad` | PIN dots + on-screen number pad. `onComplete` auto-submits, `error` shakes, optional biometric key, keyboard support. |
| `cvv-input` | 3 masked boxes plus a hint showing where the CVV is printed. Uses `otp-input`. |
| `status-sheet` | Success / failure / warning bottom sheet with up to two actions. Uses `sheet` and `button`. |
| `processing-steps` | Spinner, title, reassurance and a live checklist (done / active / pending / error). |
| `transaction-receipt` | Status, headline, details with copy buttons, amount / fee (0 = Free) / total, and a slot for actions. |

## Blocks (whole screens and flows)

Blocks install into `components/` and pull in every component they need.

```bash
npx shadcn@latest add @miz/topup-flow          # the whole Top up by card flow
npx shadcn@latest add @miz/send-money-review   # review + PIN
```

| Name | What it is |
|---|---|
| `topup-flow` | **The whole Top up by card flow**, wired: amount → CVV → SMS code (auto-submit) → processing → receipt. Also handles change card, add card, wrong code, and failure with Try again / Use another card. |
| `topup-amount` | Top up amount screen: amount, pay-with card (or a "no card" state), fee + total, terms, button with the amount. |
| `change-card-sheet` | Saved-card list in a bottom sheet. Tapping a card selects it and closes the sheet. Includes "Add a new card". Exports the `SavedCard` type. |
| `add-card-form` | Bank, card number (grouped by 4), name, expiry MM/YY, save toggle (on), validation on submit. |
| `send-money-review` | Recipient, amount, purpose, fee, total, balance after, then a PIN sheet that submits on the last digit. |

`topup-flow` doesn't call any API itself. You pass it async functions, and it owns the screens and states:

```tsx
<TopupFlow
  balance={13000}
  cards={savedCards}                       // { id, brand, last4, bank, isDefault }
  banks={[{ value: "ap", label: "Algérie Poste (Edahabia)" }]}
  onPay={({ amount, cardId, cvv }) => api.startTopup(...)}   // → { maskedPhone }
  onVerify={(code) => api.confirmTopup(code)}               // → success | wrong-code | failed
  onAddCard={(values) => api.addCard(values)}               // → SavedCard (masked)
  onDone={() => router.push("/")}
/>
```

`send-money-review` takes `onSend(pin)`. Throw an `Error("Wrong PIN. 2 attempts left.")` and that message appears under the PIN dots.

## Docs site

The same project is also the docs site, built with [Fumadocs](https://fumadocs.dev) on Next.js and animated with [Motion](https://motion.dev) (using the `@miz/tokens` durations, easings and springs; everything respects reduced motion). It has a home page with a live demo of the top-up flow, search (⌘K), a table of contents on every page, light and dark mode, and "Copy Markdown" / "Open in ChatGPT/Claude" on each page (`/docs/<page>.md`, `/llms.txt`).

```bash
pnpm --filter @miz/registry dev        # http://localhost:3000 (no password locally)
```

- Pages are MDX in `content/docs/`. The sidebar order is in the `meta.json` files.
  - `index`, `installation`, `theming`, `flutter`: guides
  - `foundations/`: colors, type, spacing, motion, drawn from `@miz/tokens`
  - `components/`, `payments/`, `blocks/`: one page per registry item (preview, install, usage, examples, API table, accessibility)
- Building blocks you can use in MDX (`docs/site/mdx.tsx`): `<ComponentPreview name="button" example="button-loading" />`, `<Installation name="button" />`, `<PmCommand args="@miz/button" />`, `<TypeTable>`, `<ComponentIndex group="Blocks" />`, the token visualizers, plus the Fumadocs ones (`Tabs`, `Steps`, `Callout`, `Cards`, `Accordions`).
- Examples: `docs/examples/<name>.tsx`. Each file is both the live preview and the code shown on the page, so keep it short and realistic. Extra examples (for example `button-loading.tsx`) must also be listed in `docs/examples/index.ts`.
- Tests fail if a registry item has no example or no page.
- Old flat URLs (`/docs/button`) redirect to the new sections (`/docs/components/button`).
- Theme: `app/miz-theme.css` is generated with `registry.json`; Fumadocs reads the same shadcn variables, so the docs look exactly like an app with `@miz/miz-theme`.

## Work on the registry

```bash
pnpm --filter @miz/registry build      # tokens → registry.json → public/r/*.json → docs site
pnpm --filter @miz/registry typecheck
pnpm --filter @miz/registry test
MIZ_REGISTRY_TOKEN=dev-token pnpm --filter @miz/registry serve   # registry only: http://localhost:4300/r/{name}.json
```

- Component source: `registry/miz/ui/*.tsx` and `registry/miz/lib/*.ts`.
- Write imports as `@/lib/utils` and `@/registry/miz/lib/…`. The CLI rewrites them to the app's own aliases.
- `registry.json` and `app/miz-theme.css` are **generated** by `scripts/gen-registry.mjs` from `@miz/tokens`. Edit that script, not the output, so the theme always matches the tokens.
- Use shadcn's variable names (`bg-primary`, `text-muted-foreground`), not `--miz-*` variables, so components work in any shadcn app.
- Partner dashboard pages (`content/docs/partner*`) are **generated** by `scripts/gen-partner-docs.mjs` from `packages/react/src/docs/catalog.ts` and the stories. After adding a component or story: `pnpm --filter @miz/react build-storybook && node --experimental-strip-types scripts/gen-partner-docs.mjs`.
- When you add an item, add `docs/examples/<name>.tsx`, list it in `docs/examples/index.ts`, and add its page in `content/docs/` (copy a neighbour).

## Hosting (Vercel, private)

Create a Vercel project from this repo:
- **Root directory:** `packages/registry`
- **Framework, install and build:** set by `vercel.json` (Next.js; `public/r/` holds the registry JSON). Install also fetches the Flutter SDK; the build runs `scripts/build-previews.sh`, which puts the `@miz/react` stories in `public/preview/web` and the Flutter widgets in `public/preview/mobile` for the docs to embed.
- **Environment variables:**
  - `MIZ_REGISTRY_TOKEN`: a long random string. Developers put it in `.env.local`.
  - `MIZ_DOCS_PASSWORD` (optional): the docs password. Without it, the docs use `MIZ_REGISTRY_TOKEN` as the password.
  - `MIZ_REGISTRY_PUBLIC` (optional): `true` opens the site and the registry to anyone, no token or password. Remove it and redeploy to lock it again.

`proxy.ts` locks the whole site:
- `/r/*` (the shadcn CLI) needs `Authorization: Bearer <MIZ_REGISTRY_TOKEN>`, otherwise 401.
- Docs pages ask the browser for a password (any user name).
- With no token set, everything returns 401.

To revoke access, change the token or the password.

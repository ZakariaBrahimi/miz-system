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
| `sheet` | Bottom sheet by default, with grab handle and safe-area padding. `hideClose` for processing states. |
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

## Work on the registry

```bash
pnpm --filter @miz/registry build      # tokens → registry.json → public/r/*.json
pnpm --filter @miz/registry typecheck
pnpm --filter @miz/registry test
MIZ_REGISTRY_TOKEN=dev-token pnpm --filter @miz/registry serve   # http://localhost:4300/r/{name}.json
```

- Component source: `registry/miz/ui/*.tsx` and `registry/miz/lib/*.ts`.
- Write imports as `@/lib/utils` and `@/registry/miz/lib/…`. The CLI rewrites them to the app's own aliases.
- `registry.json` is **generated** by `scripts/gen-registry.mjs` from `@miz/tokens`. Edit that script, not the JSON, so the theme always matches the tokens.
- Use shadcn's variable names (`bg-primary`, `text-muted-foreground`), not `--miz-*` variables, so components work in any shadcn app.

## Hosting (Vercel, private)

Create a Vercel project from this repo:
- **Root directory:** `packages/registry`
- **Build command / output:** set by `vercel.json` (`public/` holds the JSON)
- **Environment variable:** `MIZ_REGISTRY_TOKEN` = a long random string

`middleware.ts` returns 401 for any `/r/*` request without `Authorization: Bearer <token>`. To revoke access, change the token.

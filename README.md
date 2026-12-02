# miz-system — Mizaniya Pay design system

One source of design tokens for both Mizaniya Pay products, plus ready-made, animated components:

| Package | For | Tech |
|---|---|---|
| [`tokens/`](tokens) + [`packages/tokens`](packages/tokens) (`@miz/tokens`) | everything | W3C design-token JSON → Style Dictionary → CSS variables, Tailwind v4 theme, TypeScript, **Dart** |
| [`packages/react`](packages/react) (`@miz/react`) | partner dashboard | React 18/19 + TypeScript, Tailwind v4, Radix UI, Motion, Storybook |
| [`packages/flutter`](packages/flutter) (`miz_design`) | consumer app | Flutter 3 / Dart 3, Material 3 theme + widgets, flutter_animate, Widgetbook |

Built from the Figma files *Mizaniya Pay – Ultimate App* and *Mizaniya Pay – Ultimate Partner*
(Figma is not modified). See [docs/figma-audit.md](docs/figma-audit.md), the deliberate improvements in
[docs/design-decisions.md](docs/design-decisions.md), and motion rules in [docs/motion.md](docs/motion.md).

## Themes

Shared: colors, spacing (4px grid), radius, shadows, motion. Per product:

| | App | Partner |
|---|---|---|
| Font | Satoshi | Poppins |
| Arabic | IBM Plex Sans Arabic | IBM Plex Sans Arabic |
| Strong weight | Bold 700 | SemiBold 600 |
| Control height | 40 (lg 50), inputs 48 | 44 (lg 50), inputs 44 |

## Use it

### React (partner dashboard)

```bash
pnpm add github:ZakariaBrahimi/miz-system#path:packages/react
```

```tsx
import '@miz/react/styles.css';            // tokens + component styles (includes a CSS reset)
import { Button, DataTable, Toaster, notify } from '@miz/react';

// <html data-miz-theme="partner" dir="ltr|rtl">
```

Fonts: load Poppins (and IBM Plex Sans Arabic for RTL), e.g. via `@fontsource/poppins`.
Using Tailwind v4 yourself? `@import "@miz/tokens/tailwind.css";` gives you `bg-primary-600`,
`text-text-muted`, `rounded-md`, `shadow-md`, `ease-standard`, `text-md`… mapped to the same variables.

### Flutter (app)

```yaml
dependencies:
  miz_design:
    git:
      url: https://github.com/ZakariaBrahimi/miz-system.git
      path: packages/flutter
```

```dart
MaterialApp(theme: MizTheme.app(), home: …);
```

## Develop

```bash
pnpm install
pnpm tokens            # regenerate CSS / Tailwind / TS / Dart from /tokens
pnpm storybook         # component workbench on :6006 (theme + LTR/RTL switches in the toolbar)
pnpm test              # React unit tests
pnpm --filter @miz/tokens test   # WCAG contrast checks for every text/background pair
cd packages/flutter && flutter test
```

Change a color or size **only in `/tokens`**, then run `pnpm tokens`; React and Flutter both pick it up.

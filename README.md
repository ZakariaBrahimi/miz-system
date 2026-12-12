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

Private package on GitHub Packages, aliased so code imports `@miz/react`:

```jsonc
// package.json
"dependencies": { "@miz/react": "npm:@zakariabrahimi/miz-react@^0.2.0" }
```

```ini
# .npmrc in the project
@zakariabrahimi:registry=https://npm.pkg.github.com
# ~/.npmrc (each developer) and CI secrets: a GitHub token with read:packages + access to this repo
//npm.pkg.github.com/:_authToken=YOUR_TOKEN
```

```tsx
import '@miz/react/styles.css';            // tokens + component styles (includes a CSS reset)
import { Button, DataTable, Toaster, notify } from '@miz/react';
// <html data-miz-theme="partner" dir="ltr|rtl">
```

Fonts: load Poppins (and IBM Plex Sans Arabic for RTL), e.g. via `@fontsource/poppins`.
Using Tailwind v4 yourself? `@import "@miz/react/tailwind.css";` gives you `bg-primary-600`,
`text-text-muted`, `rounded-md`, `shadow-md`, `ease-standard`, `text-md`… mapped to the same variables.
Raw values for JS: `import { tokens, motion } from '@miz/react/tokens'`.

**Docs:** every screen and component, live on web and mobile, at https://miz-registry.vercel.app/docs/partner.

### Flutter (app)

```yaml
dependencies:
  miz_design:
    git:
      url: git@github.com:ZakariaBrahimi/miz-system.git   # private: needs repo access
      path: packages/flutter
      ref: flutter-v0.2.0                                # pin a release tag
```

```dart
import 'package:miz_design/miz_design.dart';

MaterialApp(theme: MizTheme.app(), home: …);   // context.miz.text.md, MizColors.primary600, MizMotion.of(context)…
```

- **Satoshi** is not bundled (Fontshare licence). Keep declaring it in the app's `pubspec.yaml` as family `Satoshi`;
  Poppins and IBM Plex Sans Arabic ship with the package.
- **Icons:** `iconsax_flutter` names are inverted — `Iconsax.home_2_copy` is the *outline* glyph, `Iconsax.home_2` the *bold* one.
- Widgets: `MizButton`, `MizTextField`, `MizOtpField`, `MizResendCode`, `MizKeypad`, `MizPinDots`, `MizBalanceCard`,
  `MizQuickAction`, `MizBottomNav`, `MizStatusBadge`, `MizTransactionTile`, `MizResultMark`, `MizSkeleton`,
  `MizToast`, `showMizBottomSheet`, `MizAnimatedIcon`, `MizLottie`.
- Payment widgets: `MizAmountInput`, `MizMoneySummary`, `MizCardRow`, `MizPinPad`, `MizCvvInput`, `showMizStatusSheet`,
  `MizProcessingSteps`, `MizTransactionReceipt`, `formatDZD`.
- Payment blocks (whole screens; you pass callbacks that call your API): `MizTopupFlow` (amount → CVV → SMS code →
  processing → receipt), `MizTopupAmount`, `MizAddCardForm`, `showMizChangeCardSheet`, `MizSendMoneyReview`.
  Same steps and wording as the web `@miz/registry` blocks.
- Live in the docs (each component page has a Mobile tab): https://miz-registry.vercel.app. Locally: `cd packages/flutter/widgetbook && flutter run -d chrome`.

## Develop

```bash
pnpm install
pnpm tokens            # regenerate CSS / Tailwind / TS / Dart from /tokens
pnpm storybook         # component workbench on :6006 (theme + LTR/RTL switches in the toolbar)
pnpm test              # React unit tests
pnpm --filter @miz/tokens test   # WCAG contrast checks for every text/background pair
cd packages/flutter && flutter test
```

## Releasing

- **React:** add a changeset in your PR (`pnpm changeset`). On `main` the Release workflow opens a
  "chore: version packages" PR; merging it publishes `@zakariabrahimi/miz-react` and tags `react-v<version>`.
- **Flutter:** bump `version:` in `packages/flutter/pubspec.yaml` and its CHANGELOG; on `main` the
  Release workflow tags `flutter-v<version>`.

## Docs site (Vercel)

One site documents web and mobile: https://miz-registry.vercel.app (Vercel project `miz-registry`, root
`packages/registry`). Its build also builds the live previews it embeds: the `@miz/react` stories
(`public/preview/web`) and the Flutter widgets (`public/preview/mobile`, Flutter fetched during install).
See `packages/registry/README.md`.

Change a color or size **only in `/tokens`**, then run `pnpm tokens`; React and Flutter both pick it up.

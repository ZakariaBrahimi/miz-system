# Design decisions: Figma → code

Figma is **not modified**. Where the code intentionally differs from Figma, it is listed here with
the reason, so the design team can review and update Figma when they choose.

Sources:
- App: *Mizaniya Pay – Ultimate App* (`UmqvQlnByf8wsYJTffxm4z`), pages **Design System** `1:6`, **Components** `1:8`.
- Partner: *Mizaniya Pay – Ultimate Partner* (`kinZ6XPkjkWVaGrGQT4XlK`), pages **⚙️ Design System** `16:2820`, **🧩 Components** `16:2819`, **🚀 New Version** `7856:222631`.

## 1. Palette fixes

| Token | Figma | Code | Why |
|---|---|---|---|
| Source of truth | two files, slightly different | partner palette + Primary 800 from app | partner file is the more complete one (has Secondary 500/700, Success 50, Error 100, Warning 50/500) |
| `primary/700` | `#235976` (both files) | `#1C455A` | Figma 700 is *lighter* than 600 (`#1F4E67`), breaking the scale. New value = midpoint of 600 and 800. Test: `packages/tokens/test` checks the scale is monotonic |
| `primary/50` | app `#EBF4F9`, partner `#FAFDFE` | `#EBF4F9` | `#FAFDFE` can't be told apart from white |
| `primary/800` | app only (`#183B4E`) | kept | missing from partner file |
| `success/700`, `warning/700`, `error/700` | — | added | status text in Figma (`#3D9456` on `#F0FDF4`, `#F79009` on `#FFFCF5`, `#DFBE1B` on `#FFFEF1`) fails WCAG AA; badges now use the 700 shades |
| `shadow/sm, md, lg` | only `xs` | added | dropdowns, toasts and modals need elevation |
| `radius/lg, xl, full` | only `sm` 4, `md` 8 | added | modals (16), cards (12), pills |
| Spacing | `spacing/0–3` (0, 4, 8, 12) | full 4px scale 0–64 | needed for layouts; same grid |

## 2. Typography

| Item | Figma | Code | Why |
|---|---|---|---|
| App H5 | Poppins SemiBold 20/28 | **Satoshi** SemiBold 20/28 | the only Poppins style in the app; the app is Satoshi everywhere else |
| Fonts per product | app Satoshi, partner Poppins | kept | each product keeps its look; the font is one theme token, so unifying later is a one-line change |
| Arabic | IBM Plex Sans Arabic (partner sidebar AR variant) | fallback in both themes, primary font when `dir="rtl"` | neither Satoshi nor Poppins has Arabic glyphs |
| `extra small` line height | "100" | 14px (app) / 15px (partner) | Figma's 100 is 100%; explicit px avoids clipping |

## 3. Components

| Component | Change | Why |
|---|---|---|
| Button | hover **darkens** to Primary 700 (Figma: lighter Primary 500) | conventional; keeps contrast for the white label |
| Button | one disabled style for both products: Gray 100 bg / Gray 400 text (Figma: app Gray 300, partner Primary 200 with near-white text) | consistency; partner disabled label was ~1.5:1 |
| Button | loading keeps the button width (Figma shrinks to 46px) | no layout jump |
| Button, all interactive | visible focus ring (Primary 400) | keyboard accessibility; Figma has none |
| Input | placeholder Gray 500 everywhere; input background `#FBFBFB` in both products (app used Gray 50) | Gray 400 placeholder failed contrast; Gray 500 on Gray 50 is 4.48:1 (just under AA) while on `#FBFBFB` it passes |
| Input (app) | height 48px (Figma 42/44) | touch target ≥ 44–48px |
| Input | added success state, helper text, character counter, clear button, password reveal | missing states |
| Switch | same 33×18 visual, invisible 44px hit area | touch target |
| Checkbox | 18px box, 32px hit area, indeterminate state | touch target, bulk select |
| Status badge | colored dot + AA text colors; "Suspend" uses warning colors | color wasn't the only signal; yellow-on-yellow was unreadable |
| Table | sticky header, sortable columns, bulk select, skeleton rows, empty state, stacked cards < 768px | usability; Figma 412px screens scroll a wide table sideways |
| Table pagination | "Showing 1–9 of 27" (Figma: "showing 1 to 1 of entries") | copy bug |
| Row actions | tooltip + aria-label on every icon button; delete asks for confirmation and offers Undo | unlabeled icons; irreversible action |
| Top bar search | real ⌘K command palette | Figma shows the shortcut but no behavior |
| Top bar balance | hide/show eye, animated digits, thousands separators | parity with the app; privacy |
| Sidebar | collapsed 72px mode with tooltips; active icon switches outline → bold | Figma has a collapse button but no collapsed design |
| Sidebar workspace switch | small (`sm`) segmented control | "Technical" was clipped at 241px |

### App (Flutter) components

| Component | Change | Why |
|---|---|---|
| Balance card | Primary 600 → 500 gradient (Figma used Primary 700 `#235976`) | the palette fix made 700 darker; the gradient keeps the card's lighter navy |
| Balance card | digits roll on change; hide blurs amounts | motion + privacy without layout jump |
| Quick action | lock icon + 10px "KYC Required" badge (Figma 7.5px); locked tiles open an explanation sheet | 7.5px text is unreadable; locked tiles were dead ends |
| Quick action / bottom nav | inactive labels Gray 500 (Figma Gray 400) | Gray 400 on white is ~2.6:1 |
| Bottom nav | sliding indicator, outline → bold icon morph, selection haptic | feedback on tab change |
| OTP | active box 2px Secondary 500 border + soft glow (Figma 1px) | 1px yellow on Gray 50 is ~1.2:1, barely visible |
| OTP | SMS autofill, paste, auto-advance, shake + haptic on error, resend countdown ring | usability |
| Keypad / PIN | press scale + haptic, long-press delete clears, PIN dots pop and shake on error | feedback |
| Transactions | grouped by date, incoming amounts green with "+" | scannability |

## 4. Motion (not in Figma)

See [motion.md](./motion.md). All animation respects the OS "reduce motion" setting.

## 5. Icons

Figma uses the **Iconsax** set ("vuesax/outline", "vuesax/linear", "vuesax/bold"). Code uses
`iconsax-react` through an adapter (`packages/react/src/icons.ts`) because the package's
`defaultProps` are ignored by React 19 (icons rendered blank). Flutter uses `iconsax_flutter`.

## Open questions for design

1. Approve the Primary 700 value `#1C455A` (or provide one).
2. Should the app adopt the 48px input height in Figma too?
3. Provide Lottie files for payment success / failure and the loading logo; code currently uses Motion-drawn equivalents (`SuccessCheck`).
4. Mobile navigation for the partner dashboard (412px screens show no menu entry point).

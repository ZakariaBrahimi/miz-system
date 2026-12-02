# Motion

Motion is new: the Figma files have no animation specs. These rules keep it consistent across React and Flutter.

## Tokens (`tokens/core/motion.json`)

| Token | Value | Use |
|---|---|---|
| `duration.fast` | 120ms | hover, press, color |
| `duration.base` | 200ms | dropdowns, tooltips, inputs |
| `duration.slow` | 320ms | modals, sheets, page transitions |
| `duration.emphasis` | 600ms | success moments only |
| `easing.standard` | cubic-bezier(0.2, 0, 0, 1) | default |
| `easing.decelerate` / `accelerate` | (0,0,0,1) / (0.3,0,1,1) | enter / exit |
| `spring.snappy` | stiffness 400, damping 30 | switches, tabs, indicators, press |
| `spring.gentle` | stiffness 220, damping 26 | modals, sidebar width |
| `spring.bouncy` | stiffness 500, damping 18 | badges, counters popping in |

Rules: animate only transform and opacity (plus height for collapses); never longer than needed;
**reduced motion** → durations become 0 (CSS media query, `useMizTransition()` in React, `MizMotion.of(context)` in Flutter).

## Libraries

| | React (partner) | Flutter (app) |
|---|---|---|
| UI motion | `motion` (Framer Motion) | `flutter_animate` + implicit animations |
| Numbers | `@number-flow/react` | `animated_flip_counter` |
| Illustrations | `@lottiefiles/dotlottie-react` | `lottie` |
| Toasts | `sonner` | custom (`MizToast`) |
| Icons | Iconsax + `<AnimatedIcon>` presets | Iconsax + `MizAnimatedIcon` |

## Per component

| Component | Animation |
|---|---|
| Button | press scale 0.97; color 120ms; spinner fades in (width fixed); success → drawn ✓ |
| Input | border/ring ease on focus; 4px shake on error; message slides down; eye icon rotates/fades |
| Checkbox | check path draws (280ms) |
| Switch | thumb spring + stretch while pressed |
| Badge | cross-fade on status change; optional pulsing dot |
| Tabs / segmented | indicator slides between items (shared layout spring) |
| Select / dropdown | grows from trigger (scale-y 0.9 → 1, 200ms); chevron rotates |
| Tooltip | 300ms delay, fade + 4px slide |
| Modal | backdrop fade; panel scale 0.96 → 1 with gentle spring |
| Toast | slide in, swipe to dismiss, countdown bar |
| Table | skeleton shimmer; rows stagger in on first load; removed rows slide out; sort arrow rotates |
| Pagination | active page highlight slides |
| Sidebar | width spring on collapse; active highlight slides; groups expand height; icon outline → bold |
| Top bar | balance digits roll; bell shakes + count pops on new notifications |
| Icons (`AnimatedIcon`) | `spin`, `shake`, `pop`, `bounce`, `pulse` — on trigger change or hover |
| Success | circle springs in, check draws (`SuccessCheck`); Lottie when design provides files |
| App (Flutter) extras | keypad press + haptic, PIN dots pop / shake on error, OTP focus glow + resend countdown ring, bottom-nav outline → bold, balance roll + blur hide |

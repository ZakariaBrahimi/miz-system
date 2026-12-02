# Figma audit

Read-only inventory of the two Mizaniya Pay Figma files used to build this system (December 2026).
Node IDs let you jump straight to a frame: `https://www.figma.com/design/<fileKey>/?node-id=<id with - instead of :>`.

## Files

| | App (consumer, Flutter) | Partner (dashboard, React) |
|---|---|---|
| File key | `UmqvQlnByf8wsYJTffxm4z` | `kinZ6XPkjkWVaGrGQT4XlK` |
| Design System page | `1:6` | `16:2820` |
| Components page | `1:8` | `16:2819` |
| Screens | Home / QR / Activities `9328:157445`, Marketplace ×4, More, Authentication, Arabic version `16175:346324` | 🚀 New Version `7856:222631`, Payment Links, Classic / Business V-TPE, 👾 Handoff |
| Frame sizes | 393×852 (iPhone 15/16), 390×844 | 1440×886–1039 desktop, 412×881 mobile |

## Foundations (Figma variables)

**Colors** (frame `23:118` app, `19:2944` partner): Primary 50–900, Secondary 50–900, Gray 50–900 (Tailwind *slate*),
Success 50/500, Error 50/100/500, Warning 50/500, black, white, background `#FBFBFB` ("backgraound").
Differences between files and the fixes applied are in [design-decisions.md](./design-decisions.md).

**Typography** (frame `7599:49906` app, `239:19653` partner)

| Style | App (Satoshi) | Partner (Poppins) |
|---|---|---|
| H1 | 64/80 Bold | 64/80 Bold |
| H2 | 48/56 Bold | 48/56 SemiBold |
| H3 | 36/48 Bold | 36/48 SemiBold |
| H4 | 24/32 Bold | 24/32 SemiBold |
| H5 | 20/28 SemiBold (Poppins) | 20/28 SemiBold |
| X-large | — | 18/24–25 |
| Large | 16/24 | 16/24 |
| Medium | 14/20 | 14/24 |
| Small | 12/20 | 12/20 |
| Extra small | 10/"100" | 10/"100" |
| Weights | Regular / Medium / **Bold** | Regular / Medium / **SemiBold** |
| Arabic | — | IBM Plex Sans Arabic (sidebar AR variant `1863:192974`) |

**Other variables:** `radius/none 0`, `radius/sm 4`, `radius/md 8`; `spacing/0 0`, `/1 4`, `/2 8`, `/3 12`;
`Shadows/xs` = 0 1 2 0 `#1212170D`.

## Components

### Shared base (both files)

| Component | App node | Partner node | Variants |
|---|---|---|---|
| Button | `30:309` | `15:2881` | Style Rounded/Link × Type Primary/Secondary Outline/Link/error × State Normal/Hover/Disabled/error (+ success, loading in app). App 40px, partner 44px; radius 8; px 12 |
| Confirm button | `1610:25005` | — | Default / confirm, 330×50 |
| Input | `42:2914`, `8166:115662` | `19:3016` | icon none/left/right/both × Default/active/disabled/error; label; partner adds LTR/Arabic variants. Field 44px, radius 8, px 12, bg `#FBFBFB`, border Gray 200 → Primary 600 on focus |
| Checkbox | `40:363`, `256:7588` | `33:3524`, `4537:221246` | off / on |
| Switch | `39:346` | `584:36519`, `5031:227549` | off / on, 33×18 |
| Avatar | `40:346` | — | initials / image, 40px |
| Spinners | `1888:21701`, `1134:31487`, `1231:26711` | `43:3972`, `399:17267` | dots, round, login |
| OTP | `166:982` | `170:9505` | default / active / success / error, 361×50 |
| Stepper | `169:1611`, `239:5395` | `2115:119895`, `5490:206166` | sign-up, KYC, payment steps |

### App-only

`nav bar 1` `612:8098` (Home / Marketplace / QR / Activity / Account, Latin + Arabic), `notification` `612:9646`,
`loading logo` `2408:32028`, `progress` (countdown / check) `20516:413097`, `suggestion` (amount chips) `6171:45691`,
`dzd` currency `1231:27568`, KYC: ID card / passport / selfie upload `268:3830`, `268:3883`, `11793:239341`,
`taken pic of id` `11883:249241`, KYC guide dialogs `11863:184964`, `editable kyc fields` `11966:214131`,
phone/email/Mizaniya-ID inputs `1888:25629`, logo variants `42:7174`.

### Partner-only

Sidebar (15 variants) `1:2350`, new V-TPE sidebar `3902:109221`, `virtual tpe navbar` `2655:196293`,
Status badge `24:3194`, `1257:55262`, Filter by `82:7828`, Sort by `190:10510` / `1392:111398`, Drop-down / status
`43:3755`, `544:31581`, Business Type `603:20531`, multi-filter `3603:173329`, key modals (Create / Update / View
secret / Regenerate / Delete) `754:71145`, `754:70897`, `754:71625`, `759:61775`, `768:92394`, Create new user
`4537:220806`, Email receipt `2166:167061`, Timer `2115:119595`, Insufficient balance `2267:138853`,
Inactive account `2271:139453`, Select payment `2110:119453`, billing switch `2989:60878`, notification upgrade
`3898:44122`, amount `4187:46833`, view withdraw `4312:49213`, connected account tab `7321:163577`.

## Screen patterns observed

- **App home:** 112px header (balance, bell), 340×194 balance card, three 108×74 quick actions (with "KYC Required" badge), promo carousel, card carousel, recent operations, agents map, 70px bottom nav + 62px FAB.
- **Partner dashboard:** 62px navy top bar, 241px sidebar, content max 1116px; most-used instances are Status (2,101), Button (1,040), row actions (Edit 942), pagination arrows (876), inputs (497).
- **States** designed throughout: loading, empty, error, success, KYC-locked.

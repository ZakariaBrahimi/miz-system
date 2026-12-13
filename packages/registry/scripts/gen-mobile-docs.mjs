// Writes the "Mobile app" docs (content/docs/mobile) for the Flutter widgets built from the
// mobile Figma file: one page per screen and one per component, each with a live Widgetbook
// preview. Edit the lists below, then run: node scripts/gen-mobile-docs.mjs
//
// Widgetbook paths are folder/component/use-case, lowercased, spaces replaced by "-".
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const out = join(root, "content/docs/mobile")
const src = (f) => `https://github.com/ZakariaBrahimi/miz-system/blob/main/packages/flutter/lib/src/widgets/${f}`
const wb = (folder, component, ...useCases) =>
  useCases.map((u) => ({ path: `${folder}/${component}/${u}`.toLowerCase().replace(/ /g, "-"), label: u }))
const comp = (component, ...u) => wb("app-components", component, ...u)
const screen = (component, ...u) => wb("screens", component, ...u)

/** [slug, title, description, use cases, widgets, file, usage, notes] */
const components = [
  ["app-bar", "App bars", "Brand header (logo + bell), inner page header with a back arrow that mirrors in RTL, and the sign-up / KYC step header.", comp("App bar", "Variants"), ["MizBrandAppBar", "MizAppBar", "MizStepAppBar", "MizBackButton"], "miz_app_bars.dart",
    `Scaffold(
  appBar: MizAppBar(title: 'Send Money'),
  // or MizBrandAppBar(notificationCount: 2, onNotifications: openNotifications)
  // or MizStepAppBar(step: 2, total: 3)
)`,
    ["Back arrows flip automatically in Arabic.", "The step header reads “Step 2 of 3” to screen readers."]],
  ["logo", "Logo", "Mizaniya Pay wordmark drawn in code: scales to any size and needs no asset.", comp("Logo", "Sizes"), ["MizLogo"], "miz_app_bars.dart", `MizLogo(height: 32)  // MizLogo(showText: false) for the mark only`, []],
  ["notification-bell", "Notification bell", "Bell with a red unread dot that pops in and a shake whenever the count goes up.", comp("Notification bell", "States"), ["MizNotificationBell"], "miz_app_bars.dart", `MizNotificationBell(count: unread, onPressed: openNotifications)`, ["The tooltip and screen-reader label include the unread count."]],
  ["step-ring", "Step ring", "Circular progress used in the sign-up and KYC headers; animates between steps.", comp("Step ring", "Progress"), ["MizStepRing"], "miz_app_bars.dart", `MizStepRing(value: step / total)`, []],
  ["tabs", "Tabs & chips", "Segmented tabs (Transactions / Requests, Phone / Mizaniya ID / Contact), underline tabs (Notification / OTP History) and filter chips.", comp("Tabs", "Segmented", "Underline", "Filter chips"), ["MizSegmentedTabs", "MizUnderlineTabs", "MizFilterChips", "MizCountPill"], "miz_tabs.dart",
    `MizSegmentedTabs(
  tabs: const [MizTab('Transactions'), MizTab('Requests', count: 3)],
  index: tab,
  onChanged: (i) => setState(() => tab = i),
)`,
    ["The selection slides between tabs; a selection haptic plays on change.", "Use `style: MizSegmentedStyle.outlined` for the outlined look."]],
  ["search-bar", "Search bar", "Search field with a Filter button. While searching, Filter turns into a close button that clears and closes the keyboard.", comp("Search bar", "With filter"), ["MizSearchBar"], "miz_search_bar.dart",
    `MizSearchBar(
  onChanged: search,
  onFilter: openFilter,
  activeFilters: range == null ? 0 : 1,
)`,
    ["A dot on Filter shows that filters are applied."]],
  ["section-card", "Section card & skeletons", "White card grouping rows under a date or title, the “My Requests” shortcut bar, and list skeletons for loading.", comp("Section card", "Default"), ["MizSectionCard", "MizShortcutBar", "MizListSkeleton"], "miz_section_card.dart",
    `MizSectionCard(title: 'Today', children: tiles)
MizListSkeleton(rows: 3, kind: MizSkeletonKind.request)`,
    []],
  ["activity-tile", "Activity tile", "Transaction row from the new Activity design: counterpart, type, status pill, signed amount (red out, green in) and time.", comp("Activity tile", "Variants"), ["MizActivityTile", "MizStatusPill", "mizFormatAmount"], "miz_activity.dart",
    `MizActivityTile(
  title: 'BNA Bank',
  type: 'Top-Up',
  amount: 200,
  incoming: true,
  status: MizActivityStatus.success,
  time: '11:00:00',
)`,
    ["Amounts use tabular figures so columns line up."]],
  ["request-card", "Request card", "Money request with Reject / Approve (received) or edit + Cancel Request (sent).", comp("Request card", "Received and sent"), ["MizRequestCard"], "miz_activity.dart",
    `MizRequestCard(
  name: 'Yacine Haired',
  userId: '2945878',
  amount: 10020,
  time: '11:00:00',
  onApprove: approve,
  onReject: reject,
  busy: rejecting, // disables both buttons while a call runs
)`,
    []],
  ["slide-to-confirm", "Slide to confirm", "Drag the thumb to the end to confirm; it springs back if released early and shows a spinner while the action runs.", comp("Slide to confirm", "Default"), ["MizSlideToConfirm"], "miz_slide_to_confirm.dart",
    `MizSlideToConfirm(onConfirmed: () async => await api.approve(id))`,
    ["Screen readers get a plain button: no dragging needed.", "If `onConfirmed` throws, the slider resets."]],
  ["request-sheets", "Request sheets", "Approve Request sheet, fingerprint confirmation and the date-range filter sheet from the Activity design.", comp("Request sheets", "Approve, fingerprint, filter"), ["showMizApproveRequestSheet", "showMizBiometricPrompt", "showMizFilterSheet", "MizDetailRows", "MizSheetHeader"], "miz_request_sheets.dart",
    `final ok = await showMizApproveRequestSheet(
  context,
  balance: 13000,
  request: const MizMoneyRequest(name: 'Ralph Edwards', amount: 100, fee: 50, purpose: 'Coffee'),
  onConfirm: () => api.approve(id),
);
final range = await showMizFilterSheet(context);`,
    ["The approve slider is disabled, with an explanation, when the balance does not cover amount + fee.", "The filter sheet refuses a “To” date before “From”."]],
  ["avatar", "Avatar & recipients", "Photo or initials avatar, brand marks for billers and banks, the recent recipients row and contact rows.", comp("Avatar", "Variants"), ["MizAvatar", "MizBrandMark", "MizRecentRecipients", "MizContactTile", "MizPerson"], "miz_avatar.dart",
    `MizAvatar(name: 'Yacine Haired', image: photo)
MizRecentRecipients(people: recent, onSelected: pick)`,
    ["Brand marks draw initials on the brand colour, so no third-party logos ship with the package; pass `logo:` to use one."]],
  ["phone-field", "Phone field", "Phone number with the flag and +213; digits are grouped in pairs and the field shakes on error.", comp("Phone field", "States"), ["MizPhoneField", "MizFlag"], "miz_form_fields.dart",
    `MizPhoneField(label: 'Phone Number', controller: phone, errorText: error)`,
    ["Letters are dropped and the length is capped at 10 digits."]],
  ["password-rules", "Password rules", "Live checklist under the password field: each rule turns into a green check when met.", comp("Password rules", "Live"), ["MizPasswordRules", "MizPasswordRule"], "miz_form_fields.dart",
    `MizPasswordRules(password: password)
final ok = MizPasswordRules.allPass(password);`,
    []],
  ["form-fields", "Form fields", "Date field, select (bottom-sheet list), choice cards (ID card / Passport, Male / Female), consent checkbox with links, copyable value and field labels with an info tip.", comp("Form fields", "Date, select, choice, consent, copy"), ["MizDateField", "MizSelectField", "MizChoiceGroup", "MizConsentCheckbox", "MizCopyField", "MizFieldLabel"], "miz_form_fields.dart",
    `MizDateField(label: 'Date of birth', value: birth, onChanged: setBirth)
MizSelectField<String>(label: 'Wilaya', value: wilaya, options: wilayas, onChanged: setWilaya)
MizChoiceGroup<String>(value: doc, onChanged: setDoc, options: const [MizOption('id', 'ID card'), MizOption('passport', 'Passport')])
MizCopyField(label: 'My Mizaniya ID', value: '127432321')`,
    ["Selects open a bottom sheet: bigger targets than a menu on a phone."]],
  ["alert-banner", "Alert banner", "Inline alert with an action, like the Home “One Last Step!” KYC nudge.", comp("Alert banner", "Tones"), ["MizAlertBanner"], "miz_home_widgets.dart",
    `MizAlertBanner(title: 'One Last Step!', message: 'Unlock all features…', actionLabel: 'Continue', onAction: startKyc)`, []],
  ["promo-carousel", "Promo carousel", "“News and offers” slides with page dots; auto-advances unless the user touches it or reduced motion is on.", comp("Promo carousel", "Default"), ["MizPromoCarousel", "MizPromoSlide"], "miz_home_widgets.dart",
    `MizPromoCarousel(title: 'News and offers', pages: const [MizPromoSlide(title: 'Enjoy 10% Cash Back')])`, []],
  ["amount-suggestions", "Amount suggestions", "Quick amount chips under an amount field (500 / 1000 / 2000).", comp("Amount suggestions", "Default"), ["MizAmountSuggestions"], "miz_home_widgets.dart",
    `MizAmountSuggestions(selected: amount, onSelected: (v) => setState(() => amount = v))`, []],
  ["fab", "Floating action button", "Round wallet button floating over the Home and More pages.", comp("Floating action button", "Default"), ["MizFab"], "miz_home_widgets.dart", `floatingActionButton: MizFab(onPressed: openWallet)`, []],
  ["payment-card-tile", "Payment card tile", "Saved card on the Cards page: bank, masked number, holder, card picture, status and Details. Expired cards turn red.", comp("Payment card tile", "Active and expired"), ["MizPaymentCardTile", "MizCardVisual"], "miz_payment_card_tile.dart",
    `MizPaymentCardTile(bank: 'Algérie Poste', last4: '2578', holder: 'Wade Warren', onDetails: open)`, ["Only the last 4 digits are ever passed in."]],
  ["notification-tile", "Notification tile", "Notification row with an inline link, unread highlight and swipe to mark as read, plus the Show all / Read / Unread toolbar.", comp("Notification tile", "Read and unread"), ["MizNotificationTile", "MizNotificationToolbar"], "miz_notification_tile.dart",
    `MizNotificationTile(
  title: 'Bill Paid',
  body: 'Your electricity bill of 3,450 DZD was paid.',
  linkLabel: 'View more',
  onLink: openReceipt,
  time: '00:23',
  unread: true,
)`, []],
  ["marketplace-tiles", "Marketplace tiles", "Category strip (All / Phone / ADSL / Bills…), biller tiles, the biller header on bill forms and offer cards.", comp("Marketplace tiles", "Categories, billers, offers"), ["MizCategoryStrip", "MizCategoryTile", "MizBillerTile", "MizBillerHeader", "MizProductCard"], "miz_marketplace.dart",
    `MizCategoryStrip(items: categories, index: cat, onChanged: setCat)
MizBillerTile(name: 'Sonelgaz', color: sonelgazYellow, onTap: openBill)
MizProductCard(title: '4G 30 GB', price: 2000, selected: true)`, []],
  ["marketplace-entrance", "Marketplace entrance", "Building blocks of the marketplace home: service icon grid with badges, Pay again cards, App Store style shelves with See all, a search launcher that opens full-screen search, recent-search chips and highlighted results.", comp("Marketplace entrance", "Grid, pay again, shelf"), ["MizServiceGrid", "MizService", "MizPayAgainCard", "MizShelf", "MizShelfTile", "MizSectionHeader", "MizSearchLauncher", "MizRecentSearchChip", "MizSearchResultTile"], "miz_market_entrance.dart",
    `MizServiceGrid(
  items: const [
    MizService(Iconsax.mobile_copy, 'Phone'),
    MizService(Iconsax.receipt_2_copy, 'Bills', badge: '2%'),
    MizService(Iconsax.category_copy, 'More'),
  ],
  onTap: openService,
)
MizPayAgainCard(name: 'Djezzy', amount: 1000, detail: '0770 12 34 56', onTap: repeat)
MizShelf(title: 'Popular now', onSeeAll: openAll, children: [
  MizShelfTile(name: 'Sonelgaz', caption: 'Bills', badge: '2%', onTap: openBill),
])
MizSearchLauncher(onTap: openSearch)`, []],
  ["settings", "Settings & profile", "Profile card with copyable ID and KYC badge, settings sections and rows (value, switch or destructive) and the app version footer.", comp("Settings", "Profile and rows"), ["MizProfileHeader", "MizSettingsSection", "MizSettingsTile", "MizKycBadge", "MizAppVersion"], "miz_settings.dart",
    `MizSettingsSection(
  title: 'App Settings',
  children: [
    MizSettingsTile(icon: Iconsax.language_square_copy, title: 'Language', value: 'English', onTap: pickLanguage),
    MizSettingsTile(icon: Iconsax.logout_copy, title: 'Logout', destructive: true, onTap: logout),
  ],
)`, []],
  ["document-capture", "Document capture", "ID card, passport and selfie capture slots: empty, uploading with progress, captured with delete, and error with retry.", comp("Document capture", "States"), ["MizDocumentCapture", "MizCaptureTips"], "miz_kyc.dart",
    `MizDocumentCapture(
  kind: MizDocumentKind.idFront,
  state: frontState,
  image: frontPhoto,
  onCapture: captureFront,
  onDelete: () => setState(() => frontState = MizCaptureState.empty),
)`, ["The placeholder is a neutral drawing; no sample document or personal data ships with the package."]],
  ["empty-state", "Empty & error states", "Empty lists, load errors and offline pages, with an optional action.", comp("Empty state", "Empty", "Error"), ["MizEmptyState"], "miz_empty_state.dart",
    `MizEmptyState(tone: MizEmptyTone.error, title: 'Something went wrong', actionLabel: 'Try again', onAction: reload)`, []],
  ["confirm-dialog", "Confirm dialog", "Brand confirm dialog for Logout, Delete account, Remove card and Reject request.", comp("Confirm dialog", "Destructive"), ["showMizConfirmDialog"], "miz_empty_state.dart",
    `final ok = await showMizConfirmDialog(context, title: 'Log out?', confirmLabel: 'Logout', destructive: true);`, []],
]

/** [slug, title, description, use cases, component slugs] */
const screens = [
  ["home", "Home", "Balance, quick actions (locked until KYC), the “One Last Step!” nudge, news and offers and the wallet button.", screen("Home (new)", "KYC required", "Verified"), ["app-bar", "alert-banner", "promo-carousel", "fab"]],
  ["activity", "Activity", "The new Activity design: Transactions and Requests tabs, search and filter, loading skeletons, approve with slide to confirm and fingerprint, reject with confirmation, and My Requests.", [...screen("Activity", "Transactions", "Requests", "My requests")], ["tabs", "search-bar", "section-card", "activity-tile", "request-card", "slide-to-confirm", "request-sheets"]],
  ["send-money", "Send money", "Recipient by phone, Mizaniya ID or contact, recent recipients and quick amounts. A number ending in 01 shows the “does not exist” error.", screen("Send money", "Phone number"), ["tabs", "avatar", "phone-field", "amount-suggestions"]],
  ["cards", "Cards", "Saved cards with status, remove with confirmation, and the empty state.", screen("Cards", "List", "No cards"), ["payment-card-tile", "empty-state", "confirm-dialog"]],
  ["notifications", "Notifications", "Notifications and OTP history, filters, mark all as read, and the empty state.", screen("Notifications", "List", "Empty"), ["tabs", "notification-tile", "empty-state"]],
  ["marketplace", "Marketplace", "The marketplace entrance: title that shrinks on scroll, search that opens a full-screen search (recent, suggested, highlighted results, no results), promo banner, Pay again, a services grid with More, and shelves (Popular now, Bills, Gaming) with See all into each category. Includes loading and error states.", screen("Marketplace", "Services", "Loading", "Error", "Search", "Search results", "No results", "Category"), ["marketplace-entrance", "marketplace-tiles", "empty-state"]],
  ["bill-payment", "Bill payment", "Bill form with field info tips, enabled once the invoice and amount are filled.", screen("Bill payment", "Sonelgaz"), ["marketplace-tiles", "form-fields"]],
  ["more", "More & profile", "Profile with KYC status (approved, pending, rejected), settings, language picker and logout confirmation.", screen("More", "Approved", "Pending KYC", "Rejected KYC"), ["settings", "confirm-dialog"]],
  ["sign-up", "Sign up", "Three steps: phone number with terms, email code (000000 is wrong), and password with live rules.", screen("Sign up", "Phone number", "Verify code", "Password"), ["app-bar", "step-ring", "phone-field", "password-rules", "form-fields"]],
  ["kyc", "KYC", "Pick ID card or passport, capture both sides (the back fails once to show the error), gender and date of birth.", screen("KYC", "Upload ID card"), ["document-capture", "form-fields"]],
]

const titleOf = Object.fromEntries(components.map((c) => [c[0], c[1]]))
const q = (s) => s.replace(/"/g, '\\"')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const header = `{/* Generated by scripts/gen-mobile-docs.mjs. Edit the script, then regenerate. */}`

for (const [slug, title, description, useCases, parts] of screens) {
  writeFileSync(
    join(out, `screen-${slug}.mdx`),
    `---
title: "${q(title)}"
description: "${q(description)}"
---

${header}

The screen below is the real Flutter build, running in the page. It is interactive: tap, type and swipe as in the app.

<MobilePreview useCases={${JSON.stringify(useCases)}} />

## Built from

<Cards>
${parts.map((p) => `  <Card title="${q(titleOf[p])}" href="/docs/mobile/${p}" />`).join("\n")}
</Cards>
`
  )
}

for (const [slug, title, description, useCases, widgets, file, usage, notes] of components) {
  writeFileSync(
    join(out, `${slug}.mdx`),
    `---
title: "${q(title)}"
description: "${q(description)}"
---

${header}

<MobilePreview useCases={${JSON.stringify(useCases)}} />

## Usage

\`\`\`dart
import 'package:miz_design/miz_design.dart';

${usage}
\`\`\`
${notes.length ? `\n## Notes\n\n${notes.map((n) => `- ${n}`).join("\n")}\n` : ""}
## Source

| Package | Exports | File |
| --- | --- | --- |
| \`miz_design\` | ${widgets.map((w) => `\`${w}\``).join(", ")} | [${file}](${src(file)}) |
`
  )
}

writeFileSync(
  join(out, "index.mdx"),
  `---
title: Overview
description: Every Mizaniya Pay mobile component and screen, built in Flutter from the mobile Figma file.
---

${header}

These pages cover the whole consumer app, not only payments: sign up, KYC, Home, Activity, Send money, Cards, Notifications, Marketplace, bills and More. Each preview is the real \`miz_design\` widget running in the page. Payment parts (amount, OTP, PIN, card, receipt) are under [Payment components](/docs/payments).

## Screens

<Cards>
${screens.map(([slug, title, description]) => `  <Card title="${q(title)}" href="/docs/mobile/screen-${slug}">${description}</Card>`).join("\n")}
</Cards>

## Components

<Cards>
${components.map(([slug, title, description]) => `  <Card title="${q(title)}" href="/docs/mobile/${slug}">${description}</Card>`).join("\n")}
</Cards>
`
)

writeFileSync(
  join(out, "meta.json"),
  JSON.stringify(
    { title: "Mobile app", pages: ["index", "---Screens---", ...screens.map((s) => `screen-${s[0]}`), "---Components---", ...components.map((c) => c[0])] },
    null,
    2
  ) + "\n"
)
console.log(`mobile docs: ${screens.length} screens, ${components.length} components`)

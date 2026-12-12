import Link from "next/link"

import { docsHref, getItem } from "@/docs/registry"
import type { UseCaseRef } from "./live-preview"

/** [registry name, Flutter widget, own widget (vs themed Material), Widgetbook use cases] */
const map: [string, string, boolean, UseCaseRef[]][] = [
  ["miz-theme", "MizTheme.app()", true, []],
  ["format-dzd", "formatDZD()", true, []],
  ["button", "MizButton", true, [{ path: "components/button/variants", label: "Variants" }, { path: "components/button/playground", label: "Playground" }]],
  ["input", "MizTextField", true, [{ path: "components/text-field/states", label: "States" }]],
  ["badge", "MizStatusBadge", true, [{ path: "components/status-badge/tones", label: "Tones" }]],
  ["skeleton", "MizSkeleton", true, [{ path: "components/feedback/skeleton", label: "Skeleton" }, { path: "components/feedback/spinner", label: "Spinner" }]],
  ["sheet", "showMizBottomSheet()", true, [{ path: "payment-blocks/change-card-sheet/open", label: "Bottom sheet" }]],
  ["sonner", "MizToast", true, []],
  ["card", "Card (Material, themed)", false, []],
  ["checkbox", "Checkbox (Material, themed)", false, []],
  ["dialog", "AlertDialog (Material, themed)", false, []],
  ["select", "DropdownMenu (Material, themed)", false, []],
  ["switch", "Switch (Material, themed)", false, []],
  ["tabs", "TabBar (Material, themed)", false, []],
  ["amount-input", "MizAmountInput", true, [{ path: "payment-components/amount-input/default", label: "Default" }]],
  ["otp-input", "MizOtpField", true, [{ path: "components/otp/entry", label: "Entry" }, { path: "components/otp/error", label: "Error" }]],
  ["pin-pad", "MizPinPad", true, [{ path: "payment-components/pin-pad/pin-1234-works", label: "PIN (1234 works)" }]],
  ["cvv-input", "MizCvvInput", true, [{ path: "payment-components/cvv-input/default", label: "Default" }]],
  ["card-row", "MizCardRow", true, [{ path: "payment-components/card-row/variants", label: "Variants" }]],
  ["money-summary", "MizMoneySummary", true, [{ path: "payment-components/money-summary/free-fee", label: "Free fee" }]],
  ["status-sheet", "showMizStatusSheet()", true, [{ path: "payment-components/status-sheet/failure", label: "Failure" }]],
  ["processing-steps", "MizProcessingSteps", true, [{ path: "payment-components/processing-steps/default", label: "Default" }]],
  ["transaction-receipt", "MizTransactionReceipt", true, [{ path: "payment-components/transaction-receipt/success", label: "Success" }]],
  ["topup-flow", "MizTopupFlow", true, [{ path: "payment-blocks/top-up-by-card-(full-flow)/with-saved-cards", label: "With saved cards" }, { path: "payment-blocks/top-up-by-card-(full-flow)/no-saved-card", label: "No saved card" }]],
  ["topup-amount", "MizTopupAmount", true, [{ path: "payment-blocks/top-up-·-amount/default", label: "Default" }]],
  ["add-card-form", "MizAddCardForm", true, [{ path: "payment-blocks/add-card-form/default", label: "Default" }]],
  ["change-card-sheet", "showMizChangeCardSheet()", true, [{ path: "payment-blocks/change-card-sheet/open", label: "Open" }]],
  ["send-money-review", "MizSendMoneyReview", true, [{ path: "payment-blocks/send-money-·-review-+-pin/pin-1234-works", label: "PIN (1234 works)" }]],
]

/** The Flutter side of a registry item, for its Mobile tab. */
export function mobileFor(name: string) {
  const row = map.find(([n]) => n === name)
  return row ? { widget: row[1], own: row[2], useCases: row[3] } : undefined
}

/** Web component -> Flutter widget table. */
export function FlutterMap() {
  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border">
      <div className="grid grid-cols-2 border-b bg-fd-muted/50 px-4 py-2 text-xs font-medium text-fd-muted-foreground">
        <span>Web (shadcn registry)</span>
        <span>Flutter (miz_design)</span>
      </div>
      {map.map(([name, widget, own]) => (
        <div key={name} className="grid grid-cols-2 items-center border-b px-4 py-2 text-sm last:border-0">
          <Link href={docsHref(name)} className="font-medium hover:text-fd-primary">
            {getItem(name)?.title ?? name}
          </Link>
          <code className={own ? "text-[13px] font-medium text-fd-primary" : "text-[13px] text-fd-muted-foreground"}>{widget}</code>
        </div>
      ))}
    </div>
  )
}

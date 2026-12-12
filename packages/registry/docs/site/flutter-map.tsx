import Link from "next/link"

import { docsHref, getItem } from "@/docs/registry"

const map: [string, string, boolean][] = [
  ["miz-theme", "MizTheme.app()", true],
  ["format-dzd", "formatDZD()", true],
  ["button", "MizButton", true],
  ["input", "MizTextField", true],
  ["badge", "MizStatusBadge", true],
  ["skeleton", "MizSkeleton", true],
  ["sheet", "showMizBottomSheet()", true],
  ["sonner", "MizToast", true],
  ["card", "Card (Material, themed)", false],
  ["checkbox", "Checkbox (Material, themed)", false],
  ["dialog", "AlertDialog (Material, themed)", false],
  ["select", "DropdownMenu (Material, themed)", false],
  ["switch", "Switch (Material, themed)", false],
  ["tabs", "TabBar (Material, themed)", false],
  ["amount-input", "MizAmountInput", true],
  ["otp-input", "MizOtpField", true],
  ["pin-pad", "MizPinPad", true],
  ["cvv-input", "MizCvvInput", true],
  ["card-row", "MizCardRow", true],
  ["money-summary", "MizMoneySummary", true],
  ["status-sheet", "showMizStatusSheet()", true],
  ["processing-steps", "MizProcessingSteps", true],
  ["transaction-receipt", "MizTransactionReceipt", true],
  ["topup-flow", "MizTopupFlow", true],
  ["topup-amount", "MizTopupAmount", true],
  ["add-card-form", "MizAddCardForm", true],
  ["change-card-sheet", "showMizChangeCardSheet()", true],
  ["send-money-review", "MizSendMoneyReview", true],
]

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

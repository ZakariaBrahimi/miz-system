// name -> example. Each file is both the live preview and the code shown on its page.
import type { ComponentType } from "react"

import AddCardForm from "./add-card-form"
import AmountInput from "./amount-input"
import Badge from "./badge"
import Button from "./button"
import ButtonLoading from "./button-loading"
import Card from "./card"
import CardRow from "./card-row"
import ChangeCardSheet from "./change-card-sheet"
import Checkbox from "./checkbox"
import CvvInput from "./cvv-input"
import Dialog from "./dialog"
import FormatDzd from "./format-dzd"
import Input from "./input"
import InputRtl from "./input-rtl"
import MizTheme from "./miz-theme"
import MoneySummary from "./money-summary"
import OtpInput from "./otp-input"
import OtpInputMasked from "./otp-input-masked"
import PinPad from "./pin-pad"
import ProcessingSteps from "./processing-steps"
import Select from "./select"
import SendMoneyReview from "./send-money-review"
import Sheet from "./sheet"
import Skeleton from "./skeleton"
import Sonner from "./sonner"
import StatusSheet from "./status-sheet"
import Switch from "./switch"
import Tabs from "./tabs"
import ThemeModes from "./theme-modes"
import TopupAmount from "./topup-amount"
import TopupFlow from "./topup-flow"
import TransactionReceipt from "./transaction-receipt"

export const examples: Record<string, ComponentType> = {
  "miz-theme": MizTheme,
  "format-dzd": FormatDzd,
  button: Button,
  input: Input,
  sheet: Sheet,
  "amount-input": AmountInput,
  "otp-input": OtpInput,
  "money-summary": MoneySummary,
  card: Card,
  badge: Badge,
  tabs: Tabs,
  sonner: Sonner,
  switch: Switch,
  checkbox: Checkbox,
  select: Select,
  dialog: Dialog,
  skeleton: Skeleton,
  "card-row": CardRow,
  "pin-pad": PinPad,
  "cvv-input": CvvInput,
  "status-sheet": StatusSheet,
  "processing-steps": ProcessingSteps,
  "transaction-receipt": TransactionReceipt,
  "change-card-sheet": ChangeCardSheet,
  "add-card-form": AddCardForm,
  "topup-amount": TopupAmount,
  "topup-flow": TopupFlow,
  "send-money-review": SendMoneyReview,
  // Extra examples used inside docs pages.
  "button-loading": ButtonLoading,
  "input-rtl": InputRtl,
  "otp-input-masked": OtpInputMasked,
  "theme-modes": ThemeModes,
}

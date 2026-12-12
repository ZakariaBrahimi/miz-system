# Changelog

## 0.3.0

- Payment widgets: `MizAmountInput` (DZD formatting, presets, min/max errors), `MizMoneySummary`, `MizCardRow`,
  `MizPinPad`, `MizCvvInput`, `showMizStatusSheet`, `MizProcessingSteps`, `MizTransactionReceipt`, plus `formatDZD`,
  `parseAmount` and `MizAmountInputFormatter`.
- Payment blocks: `MizTopupFlow`, `MizTopupAmount`, `MizAddCardForm`, `showMizChangeCardSheet`, `MizSendMoneyReview`.
- `MizOtpField`: new `obscure` and `semanticLabel`. `MizTextField`: new `inputFormatters`.
  `showMizBottomSheet`: new `isDismissible` and `enableDrag`.
- Fix: `MizTextField` and `MizOtpField` threw an assertion when reduced motion was on (new `MizAnimatedSize`).

## 0.2.0

- First tagged release (`flutter-v0.2.0`): Material 3 theme from tokens (app/partner), `MizMotion`,
  and widgets `MizButton`, `MizTextField`, `MizOtpField`, `MizResendCode`, `MizKeypad`, `MizPinDots`,
  `MizBalanceCard`, `MizQuickAction`, `MizBottomNav`, `MizStatusBadge`, `MizTransactionTile`,
  `MizResultMark`, `MizSkeleton`, `MizToast`, `showMizBottomSheet`, `MizAnimatedIcon`, `MizLottie`.

import 'package:flutter/material.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import '../widgets/miz_button.dart';
import '../widgets/miz_cvv_input.dart';
import '../widgets/miz_feedback.dart';
import '../widgets/miz_money.dart';
import '../widgets/miz_otp_field.dart';
import '../widgets/miz_processing_steps.dart';
import '../widgets/miz_status_sheet.dart';
import '../widgets/miz_transaction_receipt.dart';
import 'miz_add_card_form.dart';
import 'miz_change_card_sheet.dart';
import 'miz_flow_types.dart';
import 'miz_topup_amount.dart';

/// What your server said about the SMS code.
sealed class MizTopupResult {
  const MizTopupResult();
}

final class MizTopupSuccess extends MizTopupResult {
  const MizTopupSuccess({required this.newBalance, required this.operationId, required this.date});
  final double newBalance;
  final String operationId;

  /// Already formatted for display, e.g. "12 Dec 2026, 08:06".
  final String date;
}

final class MizTopupWrongCode extends MizTopupResult {
  const MizTopupWrongCode([this.message]);
  final String? message;
}

final class MizTopupFailed extends MizTopupResult {
  const MizTopupFailed(this.reason);
  final String reason;
}

/// The whole Top up by card flow: amount → CVV → SMS code (auto-submit) → processing → receipt.
/// Also handles changing card, adding a card, a wrong code, and failure with
/// Try again / Use another card. You give it 3 calls to your server; it does every screen.
///
/// Push it as a route: `Navigator.push(context, MaterialPageRoute(builder: (_) => MizTopupFlow(...)))`.
class MizTopupFlow extends StatefulWidget {
  const MizTopupFlow({
    super.key,
    required this.balance,
    required this.cards,
    required this.banks,
    this.min = 500,
    this.max = 100000,
    required this.onPay,
    required this.onVerify,
    this.onResendCode,
    required this.onAddCard,
    required this.onDone,
    this.onBack,
  });

  final double balance;
  final List<MizSavedCard> cards;
  final List<MizBank> banks;
  final double min;
  final double max;

  /// Starts the card payment. Returns the masked phone number the SMS went to.
  /// Throw [MizFlowException] to show its message on the failure sheet.
  final Future<String> Function({required double amount, required String cardId, required String cvv}) onPay;

  /// Checks the SMS code.
  final Future<MizTopupResult> Function(String code) onVerify;
  final Future<void> Function()? onResendCode;

  /// Saves a new card. Return it so the flow selects it. Throw [MizFlowException] to show a message.
  final Future<MizSavedCard> Function(MizAddCardValues values) onAddCard;
  final VoidCallback onDone;
  final VoidCallback? onBack;

  @override
  State<MizTopupFlow> createState() => _MizTopupFlowState();
}

enum _Screen { amount, addCard, processing, receipt }

class _MizTopupFlowState extends State<MizTopupFlow> {
  late List<MizSavedCard> _cards = [...widget.cards];
  late String? _cardId = (_cards.where((c) => c.isDefault).firstOrNull ?? _cards.firstOrNull)?.id;
  _Screen _screen = _Screen.amount;
  double _amount = 0;
  bool _busy = false;
  String? _addCardError;
  MizTopupSuccess? _result;

  MizSavedCard? get _card => _cards.where((c) => c.id == _cardId).firstOrNull;

  Future<void> _changeCard() async {
    final choice = await showMizChangeCardSheet(context, cards: _cards, selectedId: _cardId);
    if (!mounted) return;
    switch (choice) {
      case MizCardPicked(:final cardId):
        setState(() => _cardId = cardId);
      case MizAddNewCard():
        setState(() => _screen = _Screen.addCard);
      case null:
        break;
    }
  }

  Future<void> _askCvv() async {
    final card = _card;
    if (card == null) return;
    final outcome = await showMizBottomSheet<Object>(
      context,
      builder: (_) => _CvvSheet(
        amount: _amount,
        card: card,
        onPay: (cvv) => widget.onPay(amount: _amount, cardId: card.id, cvv: cvv),
      ),
    );
    if (!mounted) return;
    if (outcome is String) {
      await _askSmsCode(outcome);
    } else if (outcome is _Failure) {
      await _fail(outcome.message);
    }
  }

  Future<void> _askSmsCode(String phone, {String? error}) async {
    final code = await showMizBottomSheet<String>(
      context,
      builder: (_) => _SmsSheet(phone: phone, errorText: error, onResend: widget.onResendCode),
    );
    if (!mounted || code == null) return;
    setState(() => _screen = _Screen.processing);
    MizTopupResult result;
    try {
      result = await widget.onVerify(code);
    } catch (_) {
      result = const MizTopupFailed("We couldn't confirm the payment in time. If money was taken, it will be returned automatically.");
    }
    if (!mounted) return;
    switch (result) {
      case final MizTopupSuccess success:
        setState(() {
          _result = success;
          _screen = _Screen.receipt;
        });
      case MizTopupWrongCode(:final message):
        setState(() => _screen = _Screen.amount);
        await _askSmsCode(phone, error: message ?? 'That code is not right. Try again.');
      case MizTopupFailed(:final reason):
        setState(() => _screen = _Screen.amount);
        await _fail(reason);
    }
  }

  Future<void> _fail(String reason) async {
    final action = await showMizStatusSheet(
      context,
      status: MizStatus.error,
      title: "Top-up didn't go through",
      description: reason,
      primaryLabel: 'Try again',
      secondaryLabel: 'Use another card',
    );
    if (!mounted) return;
    if (action == MizStatusAction.primary) await _askCvv();
    if (action == MizStatusAction.secondary) await _changeCard();
  }

  Future<void> _addCard(MizAddCardValues values) async {
    setState(() {
      _busy = true;
      _addCardError = null;
    });
    try {
      final saved = await widget.onAddCard(values);
      if (!mounted) return;
      setState(() {
        _cards = [..._cards.where((c) => c.id != saved.id), saved];
        _cardId = saved.id;
        _screen = _Screen.amount;
      });
    } catch (e) {
      if (mounted) setState(() => _addCardError = mizErrorMessage(e, "We couldn't add this card. Check the details and try again."));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    final Widget page = switch (_screen) {
      _Screen.addCard => MizAddCardForm(
        key: const ValueKey('add-card'),
        banks: widget.banks,
        submitting: _busy,
        errorText: _addCardError,
        onBack: () => setState(() {
          _addCardError = null;
          _screen = _Screen.amount;
        }),
        onSubmit: _addCard,
      ),
      _Screen.processing => _ProcessingPage(key: const ValueKey('processing'), amount: _amount),
      _Screen.receipt => _ReceiptPage(key: const ValueKey('receipt'), amount: _amount, card: _card!, result: _result!, onDone: widget.onDone),
      _Screen.amount => MizTopupAmount(
        key: const ValueKey('amount'),
        balance: widget.balance,
        card: _card,
        min: widget.min,
        max: widget.max,
        initialAmount: _amount > 0 ? _amount : null,
        onBack: widget.onBack,
        onChangeCard: _changeCard,
        onAddCard: () => setState(() => _screen = _Screen.addCard),
        onSubmit: (value) {
          setState(() => _amount = value);
          _askCvv();
        },
      ),
    };
    return PopScope(
      canPop: _screen == _Screen.amount || _screen == _Screen.receipt,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop && _screen == _Screen.addCard) setState(() => _screen = _Screen.amount);
      },
      child: AnimatedSwitcher(duration: motion.base, child: page),
    );
  }
}

class _Failure {
  const _Failure(this.message);
  final String message;
}

class _CvvSheet extends StatefulWidget {
  const _CvvSheet({required this.amount, required this.card, required this.onPay});
  final double amount;
  final MizSavedCard card;
  final Future<String> Function(String cvv) onPay;

  @override
  State<_CvvSheet> createState() => _CvvSheetState();
}

class _CvvSheetState extends State<_CvvSheet> {
  String _cvv = '';
  bool _busy = false;

  Future<void> _pay() async {
    setState(() => _busy = true);
    final nav = Navigator.of(context);
    try {
      final phone = await widget.onPay(_cvv);
      nav.pop(phone);
    } catch (e) {
      nav.pop(_Failure(mizErrorMessage(e, "We couldn't start the payment. No money was taken.")));
    }
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return PopScope(
      canPop: !_busy,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text('Confirm CVV', style: miz.text.h5.copyWith(fontWeight: miz.strongWeight)),
          const SizedBox(height: MizSpacing.s1),
          Text(
            'To pay ${formatDZD(widget.amount)} from •••• ${widget.card.last4}',
            textAlign: TextAlign.center,
            style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
          ),
          const SizedBox(height: MizSpacing.s5),
          MizCvvInput(last4: widget.card.last4, onChanged: (v) => setState(() => _cvv = v)),
          const SizedBox(height: MizSpacing.s5),
          MizButton(label: 'Pay ${formatDZD(widget.amount)}', size: MizButtonSize.lg, expand: true, loading: _busy, onPressed: _cvv.length == 3 ? _pay : null),
        ],
      ),
    );
  }
}

class _SmsSheet extends StatefulWidget {
  const _SmsSheet({required this.phone, this.errorText, this.onResend});
  final String phone;
  final String? errorText;
  final Future<void> Function()? onResend;

  @override
  State<_SmsSheet> createState() => _SmsSheetState();
}

class _SmsSheetState extends State<_SmsSheet> {
  late String? _error = widget.errorText;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text('Enter the SMS code', style: miz.text.h5.copyWith(fontWeight: miz.strongWeight)),
        const SizedBox(height: MizSpacing.s1),
        Text(
          'We sent a 6-digit code to ${widget.phone} to confirm this card is yours.',
          textAlign: TextAlign.center,
          style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
        ),
        const SizedBox(height: MizSpacing.s5),
        MizOtpField(
          status: _error != null ? MizOtpStatus.error : MizOtpStatus.idle,
          errorText: _error,
          onChanged: (_) {
            if (_error != null) setState(() => _error = null);
          },
          onCompleted: (code) => Navigator.of(context).pop(code),
        ),
        const SizedBox(height: MizSpacing.s4),
        MizResendCode(seconds: 60, waitingLabel: 'Resend code in', onResend: () => widget.onResend?.call()),
        const SizedBox(height: MizSpacing.s2),
        Text(
          'The code is checked automatically once all 6 digits are entered.',
          textAlign: TextAlign.center,
          style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted),
        ),
      ],
    );
  }
}

class _ProcessingPage extends StatelessWidget {
  const _ProcessingPage({super.key, required this.amount});
  final double amount;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(MizSpacing.s4),
            child: MizProcessingSteps(
              title: 'Adding ${formatDZD(amount)} to your balance',
              description: 'Waiting for confirmation from your bank. Please keep the app open.',
              steps: const [
                MizProcessingStep('Card verified (CVV)', MizStepStatus.done),
                MizProcessingStep('SMS code confirmed', MizStepStatus.done),
                MizProcessingStep('Confirming with SATIM…', MizStepStatus.active),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ReceiptPage extends StatelessWidget {
  const _ReceiptPage({super.key, required this.amount, required this.card, required this.result, required this.onDone});
  final double amount;
  final MizSavedCard card;
  final MizTopupSuccess result;
  final VoidCallback onDone;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(MizSpacing.s4),
          children: [
            const SizedBox(height: MizSpacing.s6),
            MizTransactionReceipt(
              status: MizReceiptStatus.success,
              title: 'Balance topped up',
              subtitle: Text.rich(
                TextSpan(
                  text: '${formatDZD(amount)} added from ${card.brand.label} •••• ${card.last4}\nNew balance: ',
                  children: [
                    TextSpan(
                      text: formatDZD(result.newBalance),
                      style: const TextStyle(fontWeight: FontWeight.w600, color: MizColors.gray900),
                    ),
                  ],
                ),
              ),
              rows: [
                MizReceiptRow('Date & time', result.date),
                const MizReceiptRow('Operation', 'Top-up'),
                MizReceiptRow('Operation ID', result.operationId, copyValue: result.operationId),
              ],
              amount: amount,
              actions: [MizButton(label: 'Done', size: MizButtonSize.lg, expand: true, onPressed: onDone)],
            ),
          ],
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import '../widgets/miz_button.dart';
import '../widgets/miz_feedback.dart';
import '../widgets/miz_money.dart';
import '../widgets/miz_money_summary.dart';
import '../widgets/miz_pin_pad.dart';
import 'miz_flow_types.dart';

@immutable
class MizRecipient {
  const MizRecipient({required this.name, required this.phone});
  final String name;

  /// Masked for display, e.g. "+213 •• •• •• 12".
  final String phone;
}

/// Send money · Review and send + PIN. Shows who gets the money, the amount, purpose, fee, total
/// and the balance after. "Send" opens the PIN sheet; the PIN submits on the last digit.
///
/// [onSend] gets the PIN. Throw [MizFlowException]('Wrong PIN. 2 attempts left.') to show that
/// message under the dots. When it returns, the sheet closes and [onSent] runs.
class MizSendMoneyReview extends StatelessWidget {
  const MizSendMoneyReview({
    super.key,
    required this.recipient,
    required this.amount,
    this.fee = 0,
    this.purpose,
    this.note,
    required this.balance,
    this.pinLength = 4,
    this.onBack,
    required this.onEdit,
    required this.onSend,
    this.onSent,
    this.onBiometric,
  });

  final MizRecipient recipient;
  final double amount;
  final double fee;
  final String? purpose;
  final String? note;
  final double balance;
  final int pinLength;
  final VoidCallback? onBack;
  final VoidCallback onEdit;
  final Future<void> Function(String pin) onSend;
  final VoidCallback? onSent;
  final VoidCallback? onBiometric;

  static String initials(String name) =>
      name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).take(2).map((p) => p.characters.first.toUpperCase()).join();

  Future<void> _openPin(BuildContext context) async {
    final sent = await showMizBottomSheet<bool>(
      context,
      builder: (_) => _PinSheet(length: pinLength, onSend: onSend, onBiometric: onBiometric),
    );
    if (sent == true) onSent?.call();
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final total = amount + fee;
    final after = balance - total;

    Widget detail(String label, String value) => Padding(
      padding: const EdgeInsets.symmetric(vertical: MizSpacing.s1),
      child: Row(
        children: [
          Text(label, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
          const SizedBox(width: MizSpacing.s4),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.end,
              overflow: TextOverflow.ellipsis,
              style: miz.text.md.copyWith(fontWeight: FontWeight.w500),
            ),
          ),
        ],
      ),
    );

    return Scaffold(
      appBar: mizBlockAppBar('Review and send', onBack: onBack),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.all(MizSpacing.s4),
                children: [
                  Container(
                    padding: const EdgeInsets.all(MizSpacing.s5),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(MizRadius.xl),
                      border: Border.all(color: MizColors.gray200),
                    ),
                    child: Column(
                      children: [
                        ExcludeSemantics(
                          child: CircleAvatar(
                            radius: 28,
                            backgroundColor: MizColors.primary50,
                            child: Text(
                              initials(recipient.name),
                              style: miz.text.lg.copyWith(fontWeight: FontWeight.w600, color: MizColors.primary600),
                            ),
                          ),
                        ),
                        const SizedBox(height: MizSpacing.s3),
                        Text('You are sending', style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted)),
                        const SizedBox(height: MizSpacing.s1),
                        Text(
                          formatDZD(amount),
                          style: miz.text.h3.copyWith(
                            fontWeight: FontWeight.w600,
                            color: MizColors.primary600,
                            fontFeatures: const [FontFeature.tabularFigures()],
                          ),
                        ),
                        const SizedBox(height: MizSpacing.s1),
                        Text.rich(
                          TextSpan(
                            text: 'to ',
                            children: [
                              TextSpan(
                                text: recipient.name,
                                style: const TextStyle(fontWeight: FontWeight.w500),
                              ),
                            ],
                          ),
                          style: miz.text.md,
                        ),
                        Text(recipient.phone, style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted)),
                        const SizedBox(height: MizSpacing.s2),
                        MizButton(label: 'Edit', leadingIcon: Iconsax.edit_2_copy, variant: MizButtonVariant.link, onPressed: onEdit),
                      ],
                    ),
                  ),
                  if (purpose != null || note != null) ...[
                    const SizedBox(height: MizSpacing.s3),
                    Container(
                      padding: const EdgeInsets.all(MizSpacing.s4),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(MizRadius.xl),
                        border: Border.all(color: MizColors.gray200),
                      ),
                      child: Column(children: [if (purpose != null) detail('Purpose', purpose!), if (note != null) detail('Note', note!)]),
                    ),
                  ],
                  const SizedBox(height: MizSpacing.s3),
                  MizMoneySummary(rows: [MizMoneyRow('Amount', amount), MizMoneyRow('Fee', fee, isFee: true)], total: MizMoneyRow('Total', total)),
                  const SizedBox(height: MizSpacing.s3),
                  Text(
                    after < 0 ? 'Not enough balance. You have ${formatDZD(balance)}.' : 'Balance after sending: ${formatDZD(after)}',
                    style: miz.text.sm.copyWith(color: after < 0 ? MizColors.error500 : MizSemanticColors.textMuted),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(MizSpacing.s4, MizSpacing.s2, MizSpacing.s4, MizSpacing.s4),
              child: MizButton(label: 'Send ${formatDZD(total)}', size: MizButtonSize.lg, expand: true, onPressed: after < 0 ? null : () => _openPin(context)),
            ),
          ],
        ),
      ),
    );
  }
}

class _PinSheet extends StatefulWidget {
  const _PinSheet({required this.length, required this.onSend, this.onBiometric});
  final int length;
  final Future<void> Function(String pin) onSend;
  final VoidCallback? onBiometric;

  @override
  State<_PinSheet> createState() => _PinSheetState();
}

class _PinSheetState extends State<_PinSheet> {
  bool _busy = false;
  String? _error;

  Future<void> _send(String pin) async {
    setState(() {
      _busy = true;
      _error = null;
    });
    final nav = Navigator.of(context);
    try {
      await widget.onSend(pin);
      nav.pop(true);
    } catch (e) {
      if (mounted) {
        setState(() {
          _busy = false;
          _error = mizErrorMessage(e, 'Something went wrong. No money was sent.');
        });
      }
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
          Text('Enter your PIN', style: miz.text.h5.copyWith(fontWeight: miz.strongWeight)),
          const SizedBox(height: MizSpacing.s1),
          Text('Confirm with your ${widget.length}-digit PIN', style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
          const SizedBox(height: MizSpacing.s6),
          Stack(
            alignment: Alignment.topCenter,
            children: [
              MizPinPad(length: widget.length, enabled: !_busy, errorText: _error, onCompleted: _send, onBiometric: widget.onBiometric),
              if (_busy) const Positioned(top: 30, child: MizDotsSpinner(color: MizColors.primary600)),
            ],
          ),
        ],
      ),
    );
  }
}

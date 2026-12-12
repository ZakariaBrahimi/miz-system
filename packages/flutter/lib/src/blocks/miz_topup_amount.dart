import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import '../widgets/miz_amount_input.dart';
import '../widgets/miz_button.dart';
import '../widgets/miz_card_row.dart';
import '../widgets/miz_money.dart';
import '../widgets/miz_money_summary.dart';
import 'miz_flow_types.dart';

/// Top up · Enter amount: amount, the card you pay with (or a "no card yet" state), fee + total,
/// terms line, and a button that states the amount. Card top-ups are free by default (`fee: 0`).
class MizTopupAmount extends StatefulWidget {
  const MizTopupAmount({
    super.key,
    required this.balance,
    this.card,
    this.min = 500,
    this.max = 100000,
    this.fee = 0,
    this.presets = const [500, 1000, 2000],
    this.initialAmount,
    this.onBack,
    required this.onChangeCard,
    required this.onAddCard,
    required this.onSubmit,
    this.submitting = false,
    this.onTermsTap,
  });

  final double balance;
  final MizSavedCard? card;
  final double min;
  final double max;
  final double fee;
  final List<double> presets;
  final double? initialAmount;
  final VoidCallback? onBack;
  final VoidCallback onChangeCard;
  final VoidCallback onAddCard;
  final ValueChanged<double> onSubmit;
  final bool submitting;
  final VoidCallback? onTermsTap;

  @override
  State<MizTopupAmount> createState() => _MizTopupAmountState();
}

class _MizTopupAmountState extends State<MizTopupAmount> {
  late double? _amount = widget.initialAmount;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final card = widget.card;
    final valid = _amount != null && _amount! >= widget.min && _amount! <= widget.max;
    final total = (_amount ?? 0) + widget.fee;

    return Scaffold(
      appBar: mizBlockAppBar('Top up', onBack: widget.onBack),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.all(MizSpacing.s4),
                children: [
                  MizAmountInput(
                    value: _amount,
                    onChanged: (v) => setState(() => _amount = v),
                    min: widget.min,
                    max: widget.max,
                    presets: widget.presets,
                    balance: widget.balance,
                    label: 'Amount to add',
                    autofocus: true,
                  ),
                  const SizedBox(height: MizSpacing.s4),
                  Container(
                    padding: const EdgeInsets.all(MizSpacing.s4),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(MizRadius.xl),
                      border: Border.all(color: MizColors.gray200),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text('Pay with', style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
                        const SizedBox(height: MizSpacing.s3),
                        if (card != null)
                          MizCardRow(
                            brand: card.brand,
                            last4: card.last4,
                            bank: card.bank,
                            trailing: MizButton(label: 'Change', variant: MizButtonVariant.link, onPressed: widget.onChangeCard),
                          )
                        else
                          Container(
                            padding: const EdgeInsets.all(MizSpacing.s3),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(MizRadius.md),
                              border: Border.all(color: MizColors.gray300),
                            ),
                            child: Row(
                              children: [
                                const Icon(Iconsax.card_copy, color: MizColors.gray500),
                                const SizedBox(width: MizSpacing.s3),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text('No card saved yet', style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
                                      Text(
                                        'Add a CIB or Edahabia card once. We keep it for next time.',
                                        style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (card != null) ...[
                    const SizedBox(height: MizSpacing.s4),
                    MizMoneySummary(
                      rows: [MizMoneyRow('Top-up amount', _amount ?? 0), MizMoneyRow('Card fee', widget.fee, isFee: true)],
                      total: MizMoneyRow('You pay', total),
                    ),
                  ],
                  const SizedBox(height: MizSpacing.s4),
                  Wrap(
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      Text('By continuing you agree to the ', style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted)),
                      GestureDetector(
                        onTap: widget.onTermsTap,
                        child: Text(
                          'Terms & Conditions',
                          style: miz.text.xs.copyWith(fontWeight: FontWeight.w500, color: MizColors.primary600),
                        ),
                      ),
                      Text('.', style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted)),
                    ],
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(MizSpacing.s4, MizSpacing.s2, MizSpacing.s4, MizSpacing.s4),
              child: card != null
                  ? MizButton(
                      label: 'Top up ${formatDZD(total)}',
                      size: MizButtonSize.lg,
                      expand: true,
                      loading: widget.submitting,
                      onPressed: valid ? () => widget.onSubmit(_amount!) : null,
                    )
                  : MizButton(label: 'Add a card to continue', size: MizButtonSize.lg, expand: true, onPressed: widget.onAddCard),
            ),
          ],
        ),
      ),
    );
  }
}

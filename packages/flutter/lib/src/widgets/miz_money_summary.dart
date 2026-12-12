import 'package:flutter/material.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_money.dart';

/// One line of a [MizMoneySummary].
@immutable
class MizMoneyRow {
  const MizMoneyRow(this.label, this.amount, {this.isFee = false});
  final String label;
  final double amount;

  /// A fee of 0 shows "Free".
  final bool isFee;
}

/// Amount, fee and total, shown before a payment. A fee of 0 shows "Free".
class MizMoneySummary extends StatelessWidget {
  const MizMoneySummary({super.key, required this.rows, required this.total});
  final List<MizMoneyRow> rows;
  final MizMoneyRow total;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    Widget line(MizMoneyRow r) {
      final free = r.isFee && r.amount == 0;
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: MizSpacing.s1),
        child: Row(
          children: [
            Expanded(
              child: Text(r.label, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
            ),
            Text(
              free ? 'Free' : formatDZD(r.amount),
              style: miz.text.md.copyWith(
                fontWeight: FontWeight.w500,
                color: free ? MizColors.success500 : MizColors.gray900,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ],
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(MizSpacing.s4),
      decoration: BoxDecoration(
        color: MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.xl),
        border: Border.all(color: MizColors.gray200),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ...rows.map(line),
          const Divider(height: MizSpacing.s6, color: MizColors.gray200),
          Row(
            children: [
              Expanded(
                child: Text(total.label, style: miz.text.lg.copyWith(fontWeight: miz.strongWeight)),
              ),
              Text(
                formatDZD(total.amount),
                style: miz.text.lg.copyWith(fontWeight: miz.strongWeight, color: MizColors.primary600, fontFeatures: const [FontFeature.tabularFigures()]),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

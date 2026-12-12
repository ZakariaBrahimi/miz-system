import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';
import 'miz_money_summary.dart';
import 'miz_status_badge.dart';

enum MizReceiptStatus { success, failed, pending }

@immutable
class MizReceiptRow {
  const MizReceiptRow(this.label, this.value, {this.copyValue});
  final String label;
  final String value;

  /// Adds a copy button that copies this text (e.g. the operation ID).
  final String? copyValue;
}

/// Status, headline, details with copy buttons, amount / fee (0 = Free) / total, and actions.
class MizTransactionReceipt extends StatelessWidget {
  const MizTransactionReceipt({
    super.key,
    required this.status,
    required this.title,
    this.subtitle,
    required this.rows,
    required this.amount,
    this.fee = 0,
    this.total,
    this.actions = const [],
  });

  final MizReceiptStatus status;
  final String title;

  /// Text or rich text under the title (e.g. the new balance).
  final Widget? subtitle;
  final List<MizReceiptRow> rows;
  final double amount;
  final double fee;

  /// Defaults to amount + fee.
  final double? total;

  /// Buttons under the receipt (e.g. Done, Share).
  final List<Widget> actions;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final (badgeLabel, tone) = switch (status) {
      MizReceiptStatus.success => ('Successful', MizBadgeTone.success),
      MizReceiptStatus.failed => ('Failed', MizBadgeTone.error),
      MizReceiptStatus.pending => ('Pending', MizBadgeTone.warning),
    };
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        Center(
          child: status == MizReceiptStatus.pending
              ? Container(
                  width: 72,
                  height: 72,
                  decoration: const BoxDecoration(color: MizColors.warning50, shape: BoxShape.circle),
                  child: const Icon(Iconsax.clock, color: MizColors.warning700, size: 34),
                )
              : MizResultMark(success: status == MizReceiptStatus.success, size: 72),
        ),
        const SizedBox(height: MizSpacing.s3),
        Center(
          child: MizStatusBadge(label: badgeLabel, tone: tone),
        ),
        const SizedBox(height: MizSpacing.s3),
        Semantics(
          header: true,
          child: Text(
            title,
            textAlign: TextAlign.center,
            style: miz.text.h4.copyWith(fontWeight: miz.strongWeight, color: MizColors.gray900),
          ),
        ),
        if (subtitle != null) ...[
          const SizedBox(height: MizSpacing.s2),
          DefaultTextStyle.merge(
            textAlign: TextAlign.center,
            style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
            child: subtitle!,
          ),
        ],
        const SizedBox(height: MizSpacing.s6),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4, vertical: MizSpacing.s2),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(MizRadius.xl),
            border: Border.all(color: MizColors.gray200),
          ),
          child: Column(children: [for (final r in rows) _DetailRow(row: r)]),
        ),
        const SizedBox(height: MizSpacing.s3),
        MizMoneySummary(rows: [MizMoneyRow('Amount', amount), MizMoneyRow('Fee', fee, isFee: true)], total: MizMoneyRow('Total', total ?? amount + fee)),
        if (actions.isNotEmpty) ...[
          const SizedBox(height: MizSpacing.s6),
          for (var i = 0; i < actions.length; i++) ...[if (i > 0) const SizedBox(height: MizSpacing.s2), actions[i]],
        ],
      ],
    );
  }
}

class _DetailRow extends StatelessWidget {
  const _DetailRow({required this.row});
  final MizReceiptRow row;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 44),
      child: Row(
        children: [
          Text(row.label, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
          const SizedBox(width: MizSpacing.s4),
          Expanded(
            child: Text(
              row.value,
              textAlign: TextAlign.end,
              style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
            ),
          ),
          if (row.copyValue != null)
            IconButton(
              tooltip: 'Copy ${row.label}',
              visualDensity: VisualDensity.compact,
              icon: const Icon(Iconsax.copy_copy, size: 18, color: MizColors.gray500),
              onPressed: () async {
                await Clipboard.setData(ClipboardData(text: row.copyValue!));
                if (context.mounted) MizToast.show(context, title: 'Copied', tone: MizToastTone.success);
              },
            ),
        ],
      ),
    );
  }
}

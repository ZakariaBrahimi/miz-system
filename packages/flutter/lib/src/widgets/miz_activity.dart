import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_avatar.dart';
import 'miz_button.dart';

/// Outcome shown as a small pill next to the type ("Top-Up  Success").
enum MizActivityStatus { none, success, pending, failed }

/// Formats `200` as `200.00DZD` (Figma style: no space before the currency).
String mizFormatAmount(double v, {String currency = 'DZD', String? sign}) {
  final fixed = v.abs().toStringAsFixed(2);
  final parts = fixed.split('.');
  final buf = StringBuffer();
  final digits = parts[0];
  for (var i = 0; i < digits.length; i++) {
    if (i > 0 && (digits.length - i) % 3 == 0) buf.write(',');
    buf.write(digits[i]);
  }
  return '${sign ?? ''}$buf.${parts[1]}$currency';
}

/// Activity › Transactions row (new design): leading avatar/logo/icon, counterpart, type +
/// status pill, signed amount (red out, green in) and time.
class MizActivityTile extends StatelessWidget {
  const MizActivityTile({
    super.key,
    required this.title,
    required this.type,
    required this.amount,
    required this.time,
    this.incoming = false,
    this.leading,
    this.icon,
    this.status = MizActivityStatus.none,
    this.statusLabel,
    this.currency = 'DZD',
    this.onTap,
    this.index,
  });
  final String title;
  final String type;
  final double amount;
  final String time;
  final bool incoming;

  /// Custom leading (e.g. [MizBrandMark] or [MizAvatar]); defaults to [icon] in a soft circle.
  final Widget? leading;
  final IconData? icon;
  final MizActivityStatus status;

  /// Overrides the pill text ("Success", "Pending", "Failed").
  final String? statusLabel;
  final String currency;
  final VoidCallback? onTap;
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final amountText = mizFormatAmount(amount, currency: currency, sign: incoming ? '+' : '- ');
    final lead =
        leading ??
        Container(
          width: 36,
          height: 36,
          decoration: const BoxDecoration(color: MizColors.gray50, shape: BoxShape.circle),
          child: Icon(icon ?? (incoming ? Iconsax.receive_square_copy : Iconsax.send_2_copy), size: 18, color: MizColors.primary500),
        );
    final row = InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(MizRadius.md),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: MizSpacing.s2 + 2),
        child: Row(
          children: [
            SizedBox(width: 36, height: 36, child: FittedBox(child: lead)),
            const SizedBox(width: MizSpacing.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                  ),
                  Row(
                    children: [
                      Flexible(
                        child: Text(
                          type,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
                        ),
                      ),
                      if (status != MizActivityStatus.none) ...[const SizedBox(width: 6), MizStatusPill(status: status, label: statusLabel)],
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(width: MizSpacing.s2),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text(
                  amountText,
                  style: miz.text.md.copyWith(
                    fontWeight: FontWeight.w600,
                    color: incoming ? MizColors.success500 : MizColors.error500,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
                const SizedBox(height: 2),
                Text(time, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
              ],
            ),
          ],
        ),
      ),
    );
    final semantic = MergeSemantics(child: row);
    if (index == null || MizMotion.of(context).reduced) return semantic;
    return semantic.animate(delay: (45 * index!).ms).fadeIn(duration: 240.ms).slideX(begin: 0.04, end: 0);
  }
}

/// Tiny status pill: green Success, amber Pending, red Failed.
class MizStatusPill extends StatelessWidget {
  const MizStatusPill({super.key, required this.status, this.label});
  final MizActivityStatus status;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final (bg, fg, text) = switch (status) {
      MizActivityStatus.success => (MizColors.success50, MizColors.success700, 'Success'),
      MizActivityStatus.pending => (MizColors.warning50, MizColors.warning700, 'Pending'),
      MizActivityStatus.failed => (MizColors.error50, MizColors.error500, 'Failed'),
      MizActivityStatus.none => (MizColors.gray100, MizColors.gray600, ''),
    };
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(4)),
      child: Text(
        label ?? text,
        style: context.miz.text.xs.copyWith(color: fg, fontWeight: FontWeight.w500),
      ),
    );
  }
}

enum MizRequestDirection {
  /// Someone asked the user for money: Reject / Approve.
  received,

  /// The user asked someone: edit + Cancel Request.
  sent,
}

/// Money request card (Activity › Requests and My Requests).
class MizRequestCard extends StatelessWidget {
  const MizRequestCard({
    super.key,
    required this.name,
    required this.amount,
    required this.time,
    this.userId,
    this.image,
    this.direction = MizRequestDirection.received,
    this.onApprove,
    this.onReject,
    this.onEdit,
    this.onCancel,
    this.onTap,
    this.currency = 'DZD',
    this.busy = false,
    this.index,
  });
  final String name;
  final double amount;

  /// "11:00:00" or a range "12/12/2022 - 11:00:00".
  final String time;
  final String? userId;
  final ImageProvider? image;
  final MizRequestDirection direction;
  final VoidCallback? onApprove;
  final VoidCallback? onReject;
  final VoidCallback? onEdit;
  final VoidCallback? onCancel;
  final VoidCallback? onTap;
  final String currency;

  /// Disables the actions while an approve/reject call is running.
  final bool busy;
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final card = Container(
      padding: const EdgeInsets.all(MizSpacing.s2),
      decoration: BoxDecoration(
        color: MizColors.gray50,
        borderRadius: BorderRadius.circular(MizRadius.md),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Column(
        children: [
          InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(MizRadius.md),
            child: Padding(
              padding: const EdgeInsets.all(MizSpacing.s1),
              child: Row(
                children: [
                  MizAvatar(name: name, image: image, size: 36),
                  const SizedBox(width: MizSpacing.s3),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          name,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                        ),
                        if (userId != null) Text('ID : $userId', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                      ],
                    ),
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        mizFormatAmount(amount, currency: currency),
                        style: miz.text.md.copyWith(fontWeight: FontWeight.w600, color: MizColors.primary500),
                      ),
                      const SizedBox(height: 2),
                      Text(time, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: MizSpacing.s2),
          if (direction == MizRequestDirection.received)
            Row(
              children: [
                Expanded(
                  child: MizButton(
                    label: 'Reject',
                    variant: MizButtonVariant.secondary,
                    size: MizButtonSize.sm,
                    expand: true,
                    onPressed: busy ? null : onReject,
                  ),
                ),
                const SizedBox(width: MizSpacing.s2),
                Expanded(
                  child: _ApproveButton(onPressed: busy ? null : onApprove, loading: busy),
                ),
              ],
            )
          else
            Row(
              children: [
                SizedBox(
                  width: 32,
                  height: 32,
                  child: OutlinedButton(
                    onPressed: onEdit,
                    style: OutlinedButton.styleFrom(
                      padding: EdgeInsets.zero,
                      backgroundColor: MizColors.white,
                      side: const BorderSide(color: MizColors.gray200),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.md)),
                    ),
                    child: const Icon(Iconsax.edit_2_copy, size: 16, color: MizColors.gray800, semanticLabel: 'Edit request'),
                  ),
                ),
                const SizedBox(width: MizSpacing.s2),
                Expanded(
                  child: MizButton(
                    label: 'Cancel Request',
                    variant: MizButtonVariant.secondary,
                    size: MizButtonSize.sm,
                    expand: true,
                    onPressed: busy ? null : onCancel,
                  ),
                ),
              ],
            ),
        ],
      ),
    );
    if (index == null || MizMotion.of(context).reduced) return card;
    return card.animate(delay: (60 * index!).ms).fadeIn(duration: 260.ms).slideY(begin: 0.08, end: 0);
  }
}

/// Primary-tinted outlined "Approve" button from the Figma request card.
class _ApproveButton extends StatelessWidget {
  const _ApproveButton({required this.onPressed, this.loading = false});
  final VoidCallback? onPressed;
  final bool loading;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: context.miz.controlHeightSm,
      child: OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          backgroundColor: MizColors.primary50,
          foregroundColor: MizColors.primary600,
          disabledForegroundColor: MizColors.gray400,
          side: BorderSide(color: onPressed == null ? MizColors.gray200 : MizColors.primary500),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.md)),
        ),
        child: loading
            ? const SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2))
            : Text('Approve', style: context.miz.text.md.copyWith(fontWeight: FontWeight.w500)),
      ),
    );
  }
}

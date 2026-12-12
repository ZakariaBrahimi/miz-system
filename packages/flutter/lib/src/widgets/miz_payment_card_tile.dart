import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

enum MizCardState { active, expired, blocked }

/// Mini bank-card picture with a gradient, chip and coin pattern (Figma Cards list thumbnails).
class MizCardVisual extends StatelessWidget {
  const MizCardVisual({
    super.key,
    required this.last4,
    this.holder,
    this.colors = const [Color(0xFF2F769D), Color(0xFF1F4E67)],
    this.width = 100,
    this.bankShort = 'BNA',
  });
  final String last4;
  final String? holder;
  final List<Color> colors;
  final double width;
  final String bankShort;

  /// Gradient presets matching the Figma cards.
  static const blue = [Color(0xFF2F769D), Color(0xFF1F4E67)];
  static const purple = [Color(0xFF9B7BFF), Color(0xFF6F42E8)];
  static const coral = [Color(0xFFFF9A7A), Color(0xFFF2675A)];
  static const green = [Color(0xFF4CB673), Color(0xFF2B6B3E)];

  @override
  Widget build(BuildContext context) {
    final h = width * 0.63;
    final s = context.miz.text.xs.copyWith(color: MizColors.white, fontSize: width * 0.06, height: 1.2);
    return ExcludeSemantics(
      child: Container(
        width: width,
        height: h,
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(width * 0.06),
          gradient: LinearGradient(colors: colors, begin: Alignment.topLeft, end: Alignment.bottomRight),
        ),
        child: Stack(
          children: [
            for (var i = 0; i < 3; i++)
              Positioned(
                right: -width * 0.1 + i * 6,
                bottom: -h * 0.25 + i * h * 0.18,
                child: Container(
                  width: width * 0.5,
                  height: width * 0.22,
                  decoration: BoxDecoration(
                    color: MizColors.white.withValues(alpha: 0.10 + i * 0.05),
                    borderRadius: BorderRadius.circular(width),
                  ),
                ),
              ),
            Padding(
              padding: EdgeInsets.all(width * 0.07),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Text(bankShort, style: s.copyWith(fontWeight: FontWeight.w700)),
                      const Spacer(),
                      Icon(Iconsax.card_copy, size: width * 0.11, color: MizColors.white),
                    ],
                  ),
                  const Spacer(),
                  if (holder != null) Text(holder!, style: s, maxLines: 1, overflow: TextOverflow.ellipsis),
                  Text('•••• •••• •••• $last4', style: s.copyWith(fontSize: width * 0.055)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Saved card row on the Cards page: bank, masked number, holder, card picture, status and a
/// "Details" link. Expired cards get a red outline and tint.
class MizPaymentCardTile extends StatelessWidget {
  const MizPaymentCardTile({
    super.key,
    required this.bank,
    required this.last4,
    required this.holder,
    this.state = MizCardState.active,
    this.colors = MizCardVisual.blue,
    this.onDetails,
    this.detailsLabel = 'Details',
    this.index,
  });
  final String bank;
  final String last4;
  final String holder;
  final MizCardState state;
  final List<Color> colors;
  final VoidCallback? onDetails;
  final String detailsLabel;
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final expired = state != MizCardState.active;
    final (dot, label) = switch (state) {
      MizCardState.active => (MizColors.success500, 'Active'),
      MizCardState.expired => (MizColors.error500, 'Expired'),
      MizCardState.blocked => (MizColors.gray500, 'Blocked'),
    };
    final card = Container(
      decoration: BoxDecoration(
        color: expired ? MizColors.error50 : MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        border: Border.all(color: state == MizCardState.expired ? MizColors.error500 : MizColors.gray100),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.all(MizSpacing.s3),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        bank,
                        style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                      ),
                      const SizedBox(height: 4),
                      Text('**** **** **** $last4', style: miz.text.md.copyWith(color: MizColors.gray600)),
                      const SizedBox(height: 4),
                      Text(holder, style: miz.text.md.copyWith(color: MizColors.gray600)),
                    ],
                  ),
                ),
                MizCardVisual(last4: last4, holder: holder, colors: colors),
              ],
            ),
          ),
          Divider(height: 1, color: expired ? MizColors.error100 : MizColors.gray100),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s1),
            child: Row(
              children: [
                Container(
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(color: dot, shape: BoxShape.circle),
                ),
                const SizedBox(width: 6),
                Text(label, style: miz.text.md.copyWith(color: MizColors.gray900)),
                const Spacer(),
                TextButton(
                  onPressed: onDetails,
                  style: TextButton.styleFrom(foregroundColor: MizColors.primary600),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(detailsLabel, style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
                      const SizedBox(width: 4),
                      Transform.flip(flipX: Directionality.of(context) == TextDirection.rtl, child: const Icon(Iconsax.arrow_right_3_copy, size: 14)),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
    final s = Semantics(label: '$bank card ending $last4, $label', container: true, child: card);
    if (index == null || MizMotion.of(context).reduced) return s;
    return s.animate(delay: (70 * index!).ms).fadeIn(duration: 260.ms).slideY(begin: 0.08, end: 0);
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Figma: home "Recent operations" rows (icon in a circle, title, subtitle, amount, arrow).
/// Improvements: incoming amounts green with "+", outgoing neutral with "−", tabular numbers,
/// optional status badge, staggered fade-in on first build via [index].
class MizTransactionTile extends StatelessWidget {
  const MizTransactionTile({
    super.key,
    required this.icon,
    required this.title,
    required this.amount,
    this.subtitle,
    this.currency = 'DZD',
    this.incoming = false,
    this.trailing,
    this.onTap,
    this.index,
  });

  final IconData icon;
  final String title;
  final String? subtitle;
  final double amount;
  final String currency;
  final bool incoming;
  final Widget? trailing;
  final VoidCallback? onTap;

  /// Position in the list; enables the staggered entrance.
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final amountText = '${incoming ? '+' : '−'}${amount.toStringAsFixed(2)} $currency';
    final tile = InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(MizRadius.lg),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: MizSpacing.s3, horizontal: MizSpacing.s1),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(color: incoming ? MizColors.success50 : MizColors.primary50, shape: BoxShape.circle),
              child: Icon(icon, size: 20, color: incoming ? MizColors.success500 : MizColors.primary600),
            ),
            const SizedBox(width: MizSpacing.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  if (subtitle != null)
                    Text(
                      subtitle!,
                      style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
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
                    fontWeight: FontWeight.w500,
                    color: incoming ? MizColors.success700 : MizColors.gray900,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
                if (trailing != null) ...[const SizedBox(height: 4), trailing!],
              ],
            ),
          ],
        ),
      ),
    );
    if (index == null || motion.reduced) return tile;
    return tile
        .animate(delay: (30 * index!.clamp(0, 10)).ms)
        .fadeIn(duration: motion.base)
        .slideY(begin: 0.15, end: 0, duration: motion.base, curve: motion.standard);
  }
}

/// Sticky-style date group header ("Today", "Yesterday", "12 Nov").
class MizDateHeader extends StatelessWidget {
  const MizDateHeader(this.label, {super.key});
  final String label;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(top: MizSpacing.s4, bottom: MizSpacing.s1),
    child: Text(
      label,
      style: context.miz.text.sm.copyWith(color: MizSemanticColors.textMuted, fontWeight: FontWeight.w500),
    ),
  );
}

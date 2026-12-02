import 'package:flutter/material.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

enum MizBadgeTone { brand, success, warning, error, pending, neutral }

/// Status pill (partner Status 24:3194; app transaction states). Dot + AA text colors;
/// cross-fades when the label changes.
class MizStatusBadge extends StatelessWidget {
  const MizStatusBadge({super.key, required this.label, this.tone = MizBadgeTone.neutral, this.dot = true});
  final String label;
  final MizBadgeTone tone;
  final bool dot;

  @override
  Widget build(BuildContext context) {
    final (bg, fg, dotColor) = switch (tone) {
      MizBadgeTone.brand => (MizColors.primary100, MizColors.primary600, MizColors.primary500),
      MizBadgeTone.success => (MizColors.success50, MizColors.success700, MizColors.success500),
      MizBadgeTone.warning => (MizColors.warning50, MizColors.warning700, MizColors.warning500),
      MizBadgeTone.error => (MizColors.error50, MizColors.error500, MizColors.error500),
      MizBadgeTone.pending => (MizColors.secondary50, MizColors.secondary800, MizColors.secondary600),
      MizBadgeTone.neutral => (MizColors.gray100, MizColors.gray600, MizColors.gray400),
    };
    final motion = MizMotion.of(context);
    return AnimatedContainer(
      duration: motion.base,
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(6)),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (dot) ...[
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(color: dotColor, shape: BoxShape.circle),
            ),
            const SizedBox(width: 6),
          ],
          AnimatedSwitcher(
            duration: motion.base,
            child: Text(
              label,
              key: ValueKey(label),
              style: context.miz.text.sm.copyWith(color: fg),
            ),
          ),
        ],
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

enum MizCardBrand {
  edahabia('Edahabia', [Color(0xFFE2B93B), Color(0xFFB98B12)]),
  cib('CIB', [Color(0xFF2F769D), Color(0xFF183B4E)]),
  other('Card', [Color(0xFF94A3B8), Color(0xFF475569)]);

  const MizCardBrand(this.label, this.gradient);
  final String label;
  final List<Color> gradient;
}

/// Small card picture with the brand gradient and a chip.
class MizCardArt extends StatelessWidget {
  const MizCardArt({super.key, required this.brand, this.width = 44});
  final MizCardBrand brand;
  final double width;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      height: width * 0.64,
      padding: EdgeInsets.all(width * 0.12),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(width * 0.12),
        gradient: LinearGradient(colors: brand.gradient, begin: Alignment.topLeft, end: Alignment.bottomRight),
      ),
      alignment: AlignmentDirectional.topStart,
      child: Container(
        width: width * 0.22,
        height: width * 0.16,
        decoration: BoxDecoration(color: Colors.white.withValues(alpha: 0.7), borderRadius: BorderRadius.circular(2)),
      ),
    );
  }
}

/// A saved card: art, "Edahabia •••• 2378", bank, badge.
/// Give it [trailing] (e.g. a "Change" link), or [onTap] + [selected] for a pick list.
/// Takes only the last 4 digits, never the full number.
class MizCardRow extends StatelessWidget {
  MizCardRow({
    super.key,
    required this.brand,
    required this.last4,
    this.bank,
    this.badge,
    this.trailing,
    this.onTap,
    this.selected = false,
    this.enabled = true,
  }) : assert(RegExp(r'^\d{4}$').hasMatch(last4), 'last4 must be exactly the last 4 digits');

  final MizCardBrand brand;
  final String last4;
  final String? bank;

  /// Small pill after the bank, e.g. MizStatusBadge(label: 'Default', tone: MizBadgeTone.brand, dot: false).
  final Widget? badge;
  final Widget? trailing;
  final VoidCallback? onTap;
  final bool selected;
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final selectable = onTap != null;
    final row = AnimatedContainer(
      duration: motion.fast,
      padding: const EdgeInsets.all(MizSpacing.s3),
      decoration: BoxDecoration(
        color: selected ? MizColors.primary50 : MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        border: Border.all(color: selected ? MizColors.primary600 : MizColors.gray200, width: selected ? 1.5 : 1),
      ),
      child: Row(
        children: [
          MizCardArt(brand: brand),
          const SizedBox(width: MizSpacing.s3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  '${brand.label} •••• $last4',
                  style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900, fontFeatures: const [FontFeature.tabularFigures()]),
                ),
                if (bank != null || badge != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Row(
                      children: [
                        if (bank != null)
                          Flexible(
                            child: Text(
                              bank!,
                              style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        if (bank != null && badge != null) const SizedBox(width: MizSpacing.s2),
                        ?badge,
                      ],
                    ),
                  ),
              ],
            ),
          ),
          ?trailing,
          if (selectable)
            AnimatedSwitcher(
              duration: motion.fast,
              child: selected
                  ? const Icon(Iconsax.tick_circle, key: ValueKey('on'), color: MizColors.primary600, size: 22)
                  : const Icon(Iconsax.record_copy, key: ValueKey('off'), color: MizColors.gray300, size: 22),
            ),
        ],
      ),
    );
    if (!selectable) return Semantics(label: '${brand.label} card ending $last4', child: row);
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      button: true,
      enabled: enabled,
      label: '${brand.label} card ending $last4${bank != null ? ', $bank' : ''}',
      child: Opacity(
        opacity: enabled ? 1 : 0.5,
        child: InkWell(onTap: enabled ? onTap : null, borderRadius: BorderRadius.circular(MizRadius.lg), child: row),
      ),
    );
  }
}

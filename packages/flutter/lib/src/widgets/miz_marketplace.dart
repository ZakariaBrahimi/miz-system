import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_activity.dart';
import 'miz_avatar.dart';

/// Marketplace category tile (All / Phone / ADSL/4G / Bills / Games…). Selected = Primary outline.
class MizCategoryTile extends StatelessWidget {
  const MizCategoryTile({super.key, required this.icon, required this.label, this.selected = false, this.onTap, this.width = 76});
  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback? onTap;
  final double width;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Semantics(
      button: true,
      selected: selected,
      child: GestureDetector(
        onTap: onTap == null
            ? null
            : () {
                HapticFeedback.selectionClick();
                onTap!();
              },
        child: AnimatedContainer(
          duration: motion.base,
          curve: motion.standard,
          width: width,
          height: 72,
          decoration: BoxDecoration(
            color: selected ? MizColors.primary50 : MizColors.white,
            borderRadius: BorderRadius.circular(MizRadius.md),
            border: Border.all(color: selected ? MizColors.primary600 : MizColors.gray100),
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              AnimatedScale(
                scale: selected ? 1.1 : 1,
                duration: motion.base,
                curve: motion.pop,
                child: Icon(icon, size: 22, color: selected ? MizColors.primary600 : MizColors.gray500),
              ),
              const SizedBox(height: 6),
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: miz.text.sm.copyWith(
                  fontWeight: selected ? FontWeight.w600 : FontWeight.w400,
                  color: selected ? MizColors.primary600 : MizColors.gray500,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// Horizontal strip of [MizCategoryTile]s with a single selection.
class MizCategoryStrip extends StatelessWidget {
  const MizCategoryStrip({super.key, required this.items, required this.index, required this.onChanged});
  final List<(IconData, String)> items;
  final int index;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 72,
      child: ListView.separated(
        scrollDirection: Axis.horizontal,
        itemCount: items.length,
        separatorBuilder: (_, _) => const SizedBox(width: MizSpacing.s2),
        itemBuilder: (_, i) => MizCategoryTile(icon: items[i].$1, label: items[i].$2, selected: i == index, onTap: () => onChanged(i)),
      ),
    );
  }
}

/// Biller / operator / game tile in the marketplace grid (logo + name).
class MizBillerTile extends StatelessWidget {
  const MizBillerTile({super.key, required this.name, this.logo, this.color = MizColors.primary600, this.onTap, this.badge, this.index});
  final String name;

  /// Defaults to a [MizBrandMark] with [color].
  final Widget? logo;
  final Color color;
  final VoidCallback? onTap;

  /// e.g. "Cashback 2%".
  final String? badge;
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final tile = Material(
      color: MizColors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(MizRadius.lg),
        side: const BorderSide(color: MizColors.gray100),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        child: Stack(
          children: [
            Padding(
              padding: const EdgeInsets.all(MizSpacing.s3),
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  logo ?? MizBrandMark(name: name, color: color, size: 52),
                  const SizedBox(height: MizSpacing.s2),
                  Text(
                    name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                  ),
                ],
              ),
            ),
            if (badge != null)
              PositionedDirectional(
                top: 6,
                end: 6,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(color: MizColors.secondary100, borderRadius: BorderRadius.circular(4)),
                  child: Text(
                    badge!,
                    style: miz.text.xs.copyWith(fontWeight: FontWeight.w600, color: MizColors.secondary800),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
    if (index == null || MizMotion.of(context).reduced) return tile;
    return tile.animate(delay: (35 * index!).ms).fadeIn(duration: 220.ms).scaleXY(begin: 0.94, end: 1, curve: MizEasing.decelerate);
  }
}

/// Biller summary card at the top of a bill form (Figma: Sonelgaz "Algerian Electricity and Gas Company").
class MizBillerHeader extends StatelessWidget {
  const MizBillerHeader({super.key, required this.name, this.subtitle, this.logo, this.color = MizColors.primary600, this.trailing});
  final String name;
  final String? subtitle;
  final Widget? logo;
  final Color color;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Container(
      padding: const EdgeInsets.all(MizSpacing.s3),
      decoration: BoxDecoration(
        color: MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Row(
        children: [
          logo ?? MizBrandMark(name: name, color: color, size: 56),
          const SizedBox(width: MizSpacing.s3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: miz.text.xl.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                ),
                if (subtitle != null) Text(subtitle!, style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
              ],
            ),
          ),
          ?trailing,
        ],
      ),
    );
  }
}

/// Offer / product card (mobile plans, game top-ups, gift cards, eSIM data packs).
/// Selected cards get a Primary outline and a check.
class MizProductCard extends StatelessWidget {
  const MizProductCard({
    super.key,
    required this.title,
    required this.price,
    this.subtitle,
    this.features = const [],
    this.selected = false,
    this.onTap,
    this.currency = 'DZD',
    this.oldPrice,
    this.tag,
  });
  final String title;
  final double price;
  final String? subtitle;
  final List<String> features;
  final bool selected;
  final VoidCallback? onTap;
  final String currency;
  final double? oldPrice;

  /// e.g. "Popular", "-10%".
  final String? tag;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Semantics(
      button: true,
      selected: selected,
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: motion.base,
          padding: const EdgeInsets.all(MizSpacing.s3),
          decoration: BoxDecoration(
            color: selected ? MizColors.primary50 : MizColors.white,
            borderRadius: BorderRadius.circular(MizRadius.lg),
            border: Border.all(color: selected ? MizColors.primary600 : MizColors.gray100, width: selected ? 1.5 : 1),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      title,
                      style: miz.text.lg.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
                    ),
                  ),
                  if (tag != null)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                      decoration: BoxDecoration(color: MizColors.secondary100, borderRadius: BorderRadius.circular(4)),
                      child: Text(
                        tag!,
                        style: miz.text.xs.copyWith(fontWeight: FontWeight.w600, color: MizColors.secondary800),
                      ),
                    ),
                  AnimatedSwitcher(
                    duration: motion.base,
                    child: selected
                        ? const Padding(
                            padding: EdgeInsetsDirectional.only(start: 6),
                            child: Icon(Icons.check_circle_rounded, size: 18, color: MizColors.primary600),
                          )
                        : const SizedBox.shrink(),
                  ),
                ],
              ),
              if (subtitle != null) Text(subtitle!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
              if (features.isNotEmpty) ...[
                const SizedBox(height: MizSpacing.s2),
                for (final f in features)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 2),
                    child: Row(
                      children: [
                        const Icon(Icons.check_rounded, size: 14, color: MizColors.success500),
                        const SizedBox(width: 6),
                        Expanded(
                          child: Text(f, style: miz.text.sm.copyWith(color: MizColors.gray700)),
                        ),
                      ],
                    ),
                  ),
              ],
              const SizedBox(height: MizSpacing.s2),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Text(
                    mizFormatAmount(price, currency: ' $currency'),
                    style: miz.text.lg.copyWith(fontWeight: FontWeight.w700, color: MizColors.primary600),
                  ),
                  if (oldPrice != null) ...[
                    const SizedBox(width: 6),
                    Text(
                      mizFormatAmount(oldPrice!, currency: ''),
                      style: miz.text.sm.copyWith(color: MizColors.gray400, decoration: TextDecoration.lineThrough),
                    ),
                  ],
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_activity.dart';
import 'miz_avatar.dart';

/// One entry of a [MizServiceGrid]: a marketplace service such as Phone, Bills or Gift cards.
class MizService {
  const MizService(this.icon, this.label, {this.badge});
  final IconData icon;
  final String label;

  /// Short tag shown on the icon, e.g. "New" or "2%".
  final String? badge;
}

/// Super-app style grid of services (4 per row): tinted icon square with a label under it.
/// Use the last cell for "More" to open the full category list.
class MizServiceGrid extends StatelessWidget {
  const MizServiceGrid({super.key, required this.items, required this.onTap, this.columns = 4});
  final List<MizService> items;
  final ValueChanged<int> onTap;
  final int columns;

  @override
  Widget build(BuildContext context) {
    final reduced = MizMotion.of(context).reduced;
    return LayoutBuilder(
      builder: (context, c) {
        final w = (c.maxWidth - (columns - 1) * MizSpacing.s2) / columns;
        return Wrap(
          spacing: MizSpacing.s2,
          runSpacing: MizSpacing.s3,
          children: [
            for (var i = 0; i < items.length; i++)
              SizedBox(
                width: w,
                child: reduced
                    ? _ServiceCell(service: items[i], onTap: () => onTap(i))
                    : _ServiceCell(
                        service: items[i],
                        onTap: () => onTap(i),
                      ).animate(delay: (30 * i).ms).fadeIn(duration: 220.ms).slideY(begin: 0.15, end: 0, curve: MizEasing.decelerate),
              ),
          ],
        );
      },
    );
  }
}

class _ServiceCell extends StatelessWidget {
  const _ServiceCell({required this.service, required this.onTap});
  final MizService service;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Semantics(
      button: true,
      label: service.badge == null ? service.label : '${service.label}, ${service.badge}',
      excludeSemantics: true,
      child: InkWell(
        borderRadius: BorderRadius.circular(MizRadius.lg),
        onTap: () {
          HapticFeedback.selectionClick();
          onTap();
        },
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: MizSpacing.s1),
          child: Column(
            children: [
              Stack(
                clipBehavior: Clip.none,
                children: [
                  Container(
                    width: 56,
                    height: 56,
                    decoration: BoxDecoration(color: MizColors.primary50, borderRadius: BorderRadius.circular(MizRadius.lg)),
                    child: Icon(service.icon, size: 26, color: MizColors.primary600),
                  ),
                  if (service.badge != null)
                    PositionedDirectional(
                      top: -6,
                      end: -10,
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                        decoration: BoxDecoration(
                          color: MizColors.secondary400,
                          borderRadius: BorderRadius.circular(MizRadius.full),
                          border: Border.all(color: MizColors.white, width: 1.5),
                        ),
                        child: Text(
                          service.badge!,
                          style: miz.text.xs.copyWith(fontWeight: FontWeight.w700, color: MizColors.gray900),
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 6),
              Text(
                service.label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                textAlign: TextAlign.center,
                style: miz.text.sm.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray800),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// "Pay again" card: a recent biller with the last amount paid, one tap to repeat.
class MizPayAgainCard extends StatelessWidget {
  const MizPayAgainCard({
    super.key,
    required this.name,
    required this.amount,
    this.color = MizColors.primary600,
    this.detail,
    this.onTap,
    this.currency = 'DZD',
    this.width = 152,
  });
  final String name;
  final double amount;
  final Color color;

  /// e.g. the phone number or the contract reference.
  final String? detail;
  final VoidCallback? onTap;
  final String currency;
  final double width;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final money = mizFormatAmount(amount, currency: ' $currency');
    return Semantics(
      button: true,
      label: 'Pay $name again, $money${detail == null ? '' : ', $detail'}',
      excludeSemantics: true,
      child: SizedBox(
        width: width,
        child: Material(
          color: MizColors.white,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(MizRadius.lg),
            side: const BorderSide(color: MizColors.gray100),
          ),
          child: InkWell(
            borderRadius: BorderRadius.circular(MizRadius.lg),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsets.all(MizSpacing.s3),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      MizBrandMark(name: name, color: color, size: 32),
                      const Spacer(),
                      const Icon(Iconsax.repeat_copy, size: 18, color: MizColors.primary600),
                    ],
                  ),
                  const SizedBox(height: MizSpacing.s2),
                  Text(
                    name,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
                  ),
                  if (detail != null)
                    Text(
                      detail!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                    ),
                  const SizedBox(height: MizSpacing.s1),
                  Text(
                    money,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w700, color: MizColors.primary600),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Section header with an optional "See all" action, used above shelves and grids.
class MizSectionHeader extends StatelessWidget {
  const MizSectionHeader({super.key, required this.title, this.onSeeAll, this.seeAllLabel = 'See all', this.subtitle});
  final String title;
  final String? subtitle;
  final VoidCallback? onSeeAll;
  final String seeAllLabel;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Semantics(
                header: true,
                child: Text(
                  title,
                  style: miz.text.xl.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
                ),
              ),
              if (subtitle != null) Text(subtitle!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
            ],
          ),
        ),
        if (onSeeAll != null)
          TextButton(
            onPressed: onSeeAll,
            style: TextButton.styleFrom(
              foregroundColor: MizColors.primary600,
              minimumSize: const Size(48, 40),
              padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s2),
            ),
            child: Semantics(
              label: '$seeAllLabel $title',
              excludeSemantics: true,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    seeAllLabel,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w600, color: MizColors.primary600),
                  ),
                  const SizedBox(width: 2),
                  Directionality.of(context) == TextDirection.rtl
                      ? const Icon(Iconsax.arrow_left_2_copy, size: 16)
                      : const Icon(Iconsax.arrow_right_3_copy, size: 16),
                ],
              ),
            ),
          ),
      ],
    );
  }
}

/// Horizontal shelf (App Store style): a [MizSectionHeader] and a row of items that bleeds to the
/// screen edges. Put it in a full-width parent; [padding] keeps the first item aligned with the page.
class MizShelf extends StatelessWidget {
  const MizShelf({super.key, required this.title, required this.children, this.subtitle, this.onSeeAll, this.height = 132, this.padding = MizSpacing.s4});
  final String title;
  final String? subtitle;
  final List<Widget> children;
  final VoidCallback? onSeeAll;
  final double height;
  final double padding;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: EdgeInsetsDirectional.only(start: padding, end: padding - MizSpacing.s2),
          child: MizSectionHeader(title: title, subtitle: subtitle, onSeeAll: onSeeAll),
        ),
        const SizedBox(height: MizSpacing.s2),
        SizedBox(
          height: height,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: EdgeInsets.symmetric(horizontal: padding),
            itemCount: children.length,
            separatorBuilder: (_, _) => const SizedBox(width: MizSpacing.s2),
            itemBuilder: (_, i) => children[i],
          ),
        ),
      ],
    );
  }
}

/// Compact biller card for shelves: brand mark, name, caption and an optional cashback tag.
class MizShelfTile extends StatelessWidget {
  const MizShelfTile({super.key, required this.name, this.color = MizColors.primary600, this.caption, this.badge, this.onTap, this.width = 96});
  final String name;
  final Color color;
  final String? caption;
  final String? badge;
  final VoidCallback? onTap;
  final double width;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Semantics(
      button: true,
      label: [name, ?caption, ?badge].join(', '),
      excludeSemantics: true,
      child: SizedBox(
        width: width,
        child: InkWell(
          borderRadius: BorderRadius.circular(MizRadius.lg),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: MizSpacing.s1),
            child: Column(
              children: [
                Stack(
                  clipBehavior: Clip.none,
                  children: [
                    MizBrandMark(name: name, color: color, size: 64),
                    if (badge != null)
                      PositionedDirectional(
                        bottom: -6,
                        start: 0,
                        end: 0,
                        child: Center(
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                            decoration: BoxDecoration(
                              color: MizColors.secondary100,
                              borderRadius: BorderRadius.circular(MizRadius.full),
                              border: Border.all(color: MizColors.white, width: 1.5),
                            ),
                            child: Text(
                              badge!,
                              style: miz.text.xs.copyWith(fontWeight: FontWeight.w700, color: MizColors.secondary800),
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: MizSpacing.s3),
                Text(
                  name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                ),
                if (caption != null)
                  Text(
                    caption!,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Search field look-alike that opens the full-screen search. Wrapped in a [Hero] so the field
/// flies into place on the search screen (use the same [heroTag] there).
class MizSearchLauncher extends StatelessWidget {
  const MizSearchLauncher({super.key, required this.onTap, this.hint = 'Search services', this.heroTag = 'miz-market-search'});
  final VoidCallback onTap;
  final String hint;
  final Object heroTag;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Hero(
      tag: heroTag,
      child: Material(
        color: MizColors.white,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(MizRadius.md),
          side: const BorderSide(color: MizColors.gray200),
        ),
        child: Semantics(
          button: true,
          label: hint,
          excludeSemantics: true,
          child: InkWell(
            borderRadius: BorderRadius.circular(MizRadius.md),
            onTap: onTap,
            child: SizedBox(
              height: 44,
              child: Row(
                children: [
                  const SizedBox(width: MizSpacing.s3),
                  const Icon(Iconsax.search_normal_1_copy, size: 20, color: MizColors.gray500),
                  const SizedBox(width: MizSpacing.s2),
                  Expanded(
                    child: Text(hint, style: miz.text.md.copyWith(color: MizColors.gray500)),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Removable recent-search chip (clock icon, label, remove button).
class MizRecentSearchChip extends StatelessWidget {
  const MizRecentSearchChip({super.key, required this.label, required this.onTap, this.onRemove});
  final String label;
  final VoidCallback onTap;
  final VoidCallback? onRemove;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Material(
      color: MizColors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(MizRadius.full),
        side: const BorderSide(color: MizColors.gray200),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          InkWell(
            borderRadius: BorderRadius.circular(MizRadius.full),
            onTap: onTap,
            child: Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(MizSpacing.s3, 8, MizSpacing.s1, 8),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Iconsax.clock_copy, size: 16, color: MizColors.gray500),
                  const SizedBox(width: 6),
                  Text(label, style: miz.text.md.copyWith(color: MizColors.gray800)),
                ],
              ),
            ),
          ),
          if (onRemove != null)
            IconButton(
              tooltip: 'Remove $label',
              visualDensity: VisualDensity.compact,
              constraints: const BoxConstraints(minWidth: 36, minHeight: 36),
              iconSize: 16,
              onPressed: onRemove,
              icon: const Icon(Icons.close, color: MizColors.gray500),
            )
          else
            const SizedBox(width: MizSpacing.s2),
        ],
      ),
    );
  }
}

/// Search result row: brand mark, name, category and a chevron.
class MizSearchResultTile extends StatelessWidget {
  const MizSearchResultTile({super.key, required this.name, this.category, this.color = MizColors.primary600, this.onTap, this.query = ''});
  final String name;
  final String? category;
  final Color color;
  final VoidCallback? onTap;

  /// Matching part of [name] is shown in bold.
  final String query;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final base = miz.text.lg.copyWith(color: MizColors.gray900);
    final i = query.isEmpty ? -1 : name.toLowerCase().indexOf(query.toLowerCase());
    final title = i < 0
        ? Text(name, style: base.copyWith(fontWeight: FontWeight.w500))
        : Text.rich(
            TextSpan(
              style: base,
              children: [
                TextSpan(text: name.substring(0, i)),
                TextSpan(
                  text: name.substring(i, i + query.length),
                  style: const TextStyle(fontWeight: FontWeight.w700),
                ),
                TextSpan(text: name.substring(i + query.length)),
              ],
            ),
          );
    return Semantics(
      button: true,
      label: [name, ?category].join(', '),
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4, vertical: MizSpacing.s2),
          child: Row(
            children: [
              MizBrandMark(name: name, color: color, size: 40),
              const SizedBox(width: MizSpacing.s3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    title,
                    if (category != null) Text(category!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                  ],
                ),
              ),
              Icon(
                Directionality.of(context) == TextDirection.rtl ? Iconsax.arrow_left_2_copy : Iconsax.arrow_right_3_copy,
                size: 18,
                color: MizColors.gray400,
              ),
            ],
          ),
        ),
      ),
    );
  }
}

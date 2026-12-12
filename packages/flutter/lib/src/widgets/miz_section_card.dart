import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

/// White rounded card with an optional small header ("Today", "Tue, Sep 15", "Security & Privacy").
/// Used to group activity rows, notifications and settings.
class MizSectionCard extends StatelessWidget {
  const MizSectionCard({
    super.key,
    this.title,
    required this.children,
    this.padding = const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s2),
    this.outsideTitle = false,
    this.dividers = false,
    this.index,
  });
  final String? title;
  final List<Widget> children;
  final EdgeInsetsGeometry padding;

  /// Settings style: the title sits above the card instead of inside it.
  final bool outsideTitle;

  /// Thin dividers between children.
  final bool dividers;

  /// Position in a list; enables the staggered entrance.
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final header = title == null
        ? null
        : Padding(
            padding: EdgeInsetsDirectional.only(start: outsideTitle ? MizSpacing.s1 : 0, top: MizSpacing.s1, bottom: MizSpacing.s2),
            child: Text(
              title!,
              style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted, fontWeight: FontWeight.w500),
            ),
          );
    final items = <Widget>[
      for (var i = 0; i < children.length; i++) ...[if (dividers && i > 0) const Divider(height: 1, thickness: 1, color: MizColors.gray100), children[i]],
    ];
    final card = Container(
      width: double.infinity,
      padding: padding,
      decoration: BoxDecoration(
        color: MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [if (!outsideTitle && header != null) header, ...items]),
    );
    final out = outsideTitle && header != null ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [header, card]) : card;
    if (index == null || MizMotion.of(context).reduced) return out;
    return out.animate(delay: (60 * index!).ms).fadeIn(duration: 260.ms).slideY(begin: 0.06, end: 0, curve: MizEasing.decelerate);
  }
}

/// Full-width shortcut bar with an icon, label and chevron (Activity › "My Requests").
class MizShortcutBar extends StatelessWidget {
  const MizShortcutBar({super.key, required this.label, this.icon = Iconsax.arrow_swap_horizontal_copy, this.onTap, this.count});
  final String label;
  final IconData icon;
  final VoidCallback? onTap;
  final int? count;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Material(
      color: MizColors.primary50,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(MizRadius.md),
        side: const BorderSide(color: MizColors.primary200),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(MizRadius.md),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s2 + 2),
          child: Row(
            children: [
              Icon(icon, size: 18, color: MizColors.gray800),
              const SizedBox(width: MizSpacing.s2),
              Expanded(
                child: Text(
                  label,
                  style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                ),
              ),
              if (count != null) ...[
                Text(
                  '$count',
                  style: miz.text.sm.copyWith(color: MizColors.primary600, fontWeight: FontWeight.w600),
                ),
                const SizedBox(width: MizSpacing.s1),
              ],
              Transform.flip(
                flipX: Directionality.of(context) == TextDirection.rtl,
                child: const Icon(Iconsax.arrow_right_3_copy, size: 16, color: MizColors.gray500),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

enum MizSkeletonKind {
  /// Avatar + two lines + amount (transactions, notifications).
  row,

  /// Row + two button placeholders (requests).
  request,
}

/// Loading placeholder for a list section (Figma: Activity loading states).
class MizListSkeleton extends StatelessWidget {
  const MizListSkeleton({super.key, this.rows = 3, this.kind = MizSkeletonKind.row, this.header = true});
  final int rows;
  final MizSkeletonKind kind;
  final bool header;

  @override
  Widget build(BuildContext context) {
    Widget row() => const Padding(
      padding: EdgeInsets.symmetric(vertical: MizSpacing.s2),
      child: Row(
        children: [
          MizSkeleton(height: 36, circle: true),
          SizedBox(width: MizSpacing.s3),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                MizSkeleton(width: 96, height: 10),
                SizedBox(height: 8),
                Row(children: [MizSkeleton(width: 64, height: 8), SizedBox(width: 8), MizSkeleton(width: 44, height: 16)]),
              ],
            ),
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [MizSkeleton(width: 64, height: 8), SizedBox(height: 10), MizSkeleton(width: 64, height: 8)],
          ),
        ],
      ),
    );
    Widget request() => Container(
      margin: const EdgeInsets.symmetric(vertical: MizSpacing.s1),
      padding: const EdgeInsets.all(MizSpacing.s2),
      decoration: BoxDecoration(
        color: MizColors.gray50,
        borderRadius: BorderRadius.circular(MizRadius.md),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Column(
        children: [
          row(),
          const Row(
            children: [
              Expanded(child: MizSkeleton(height: 32)),
              SizedBox(width: 8),
              Expanded(child: MizSkeleton(height: 32)),
            ],
          ),
        ],
      ),
    );
    return Semantics(
      label: 'Loading',
      child: ExcludeSemantics(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (header) const Padding(padding: EdgeInsets.only(bottom: 4), child: MizSkeleton(width: 48, height: 10)),
            for (var i = 0; i < rows; i++) kind == MizSkeletonKind.row ? row() : request(),
          ],
        ),
      ),
    );
  }
}

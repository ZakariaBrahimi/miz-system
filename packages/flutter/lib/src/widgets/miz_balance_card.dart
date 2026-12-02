import 'dart:ui';

import 'package:animated_flip_counter/animated_flip_counter.dart';
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Figma: app home "card mizaniya" (1231:27684) — 340px navy card, "Available balance",
/// 24px bold amount with eye toggle, Spent / Earned split, coins illustration.
///
/// Improvements: digits roll when the balance changes, hiding blurs the amounts instead of
/// swapping to "••••", thousands separators, tabular numbers, and a Primary 600→500 gradient
/// (Figma used Primary 700 #235976, which the palette fix made darker).
class MizBalanceCard extends StatefulWidget {
  const MizBalanceCard({
    super.key,
    required this.balance,
    this.spent,
    this.earned,
    this.currency = 'DZD',
    this.title = 'Available balance',
    this.accountLabel = 'My account',
    this.spentLabel = 'Spent',
    this.earnedLabel = 'Earned',
    this.onAccountTap,
    this.initiallyHidden = false,
    this.onHiddenChanged,
  });

  final double balance;
  final double? spent;
  final double? earned;
  final String currency;
  final String title;
  final String accountLabel;
  final String spentLabel;
  final String earnedLabel;
  final VoidCallback? onAccountTap;
  final bool initiallyHidden;
  final ValueChanged<bool>? onHiddenChanged;

  @override
  State<MizBalanceCard> createState() => _MizBalanceCardState();
}

class _MizBalanceCardState extends State<MizBalanceCard> {
  late bool _hidden = widget.initiallyHidden;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final white = miz.text.md.copyWith(color: MizColors.white);

    Widget amount(double value, TextStyle style) {
      final counter = AnimatedFlipCounter(
        value: value,
        fractionDigits: 2,
        thousandSeparator: ',',
        suffix: ' ${widget.currency}',
        duration: motion.slow,
        curve: motion.standard,
        textStyle: style.copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
      );
      return TweenAnimationBuilder<double>(
        tween: Tween(end: _hidden ? 8 : 0),
        duration: motion.base,
        builder: (_, sigma, child) => ImageFiltered(
          imageFilter: ImageFilter.blur(sigmaX: sigma, sigmaY: sigma),
          child: child,
        ),
        child: ExcludeSemantics(excluding: _hidden, child: counter),
      );
    }

    Widget split(String label, double? value, Color dot) => Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(color: dot, shape: BoxShape.circle),
            ),
            const SizedBox(width: 6),
            Text(
              label,
              style: miz.text.sm.copyWith(color: MizColors.gray100, fontWeight: FontWeight.w500),
            ),
          ],
        ),
        const SizedBox(height: 6),
        amount(value ?? 0, miz.text.lg.copyWith(color: MizColors.white, fontWeight: FontWeight.w500)),
      ],
    );

    return Container(
      clipBehavior: Clip.antiAlias,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(MizRadius.xl),
        gradient: const LinearGradient(
          begin: AlignmentDirectional.topStart,
          end: AlignmentDirectional.bottomEnd,
          colors: [MizColors.primary600, MizColors.primary500],
        ),
      ),
      child: Stack(
        children: [
          PositionedDirectional(
            end: -2,
            bottom: -16,
            child: SvgPicture.asset('assets/balance-card-coins.svg', package: 'miz_design', width: 166, excludeFromSemantics: true),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s4),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    Expanded(child: Text(widget.title, style: white)),
                    InkWell(
                      onTap: widget.onAccountTap,
                      borderRadius: BorderRadius.circular(5),
                      child: Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 3),
                        child: Row(
                          children: [
                            Text(
                              widget.accountLabel,
                              style: miz.text.sm.copyWith(color: MizColors.white, fontWeight: FontWeight.w500),
                            ),
                            const SizedBox(width: MizSpacing.s2),
                            Transform.flip(
                              flipX: Directionality.of(context) == TextDirection.rtl,
                              child: const Icon(Iconsax.arrow_right_3_copy, size: 12, color: MizColors.white),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: MizSpacing.s3),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Flexible(child: amount(widget.balance, miz.text.h4.copyWith(color: MizColors.white))),
                    const SizedBox(width: MizSpacing.s2),
                    IconButton(
                      tooltip: _hidden ? 'Show balance' : 'Hide balance',
                      visualDensity: VisualDensity.compact,
                      onPressed: () {
                        setState(() => _hidden = !_hidden);
                        widget.onHiddenChanged?.call(_hidden);
                      },
                      icon: AnimatedSwitcher(
                        duration: motion.fast,
                        transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
                        child: Icon(_hidden ? Iconsax.eye_slash_copy : Iconsax.eye_copy, key: ValueKey(_hidden), size: 18, color: MizColors.white),
                      ),
                    ),
                  ],
                ),
                if (widget.spent != null || widget.earned != null) ...[
                  const SizedBox(height: MizSpacing.s6),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: 9),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(MizRadius.md),
                      border: Border.all(color: MizColors.primary200.withValues(alpha: 0.4)),
                    ),
                    child: IntrinsicHeight(
                      child: Row(
                        children: [
                          Expanded(child: split(widget.spentLabel, widget.spent, MizColors.error500)),
                          VerticalDivider(color: MizColors.primary200.withValues(alpha: 0.4), width: MizSpacing.s6),
                          Expanded(child: split(widget.earnedLabel, widget.earned, MizColors.success500)),
                        ],
                      ),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ],
      ),
    );
  }
}

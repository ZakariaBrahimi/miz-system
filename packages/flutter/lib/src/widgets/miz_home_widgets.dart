import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_activity.dart';

enum MizBannerTone { info, warning, error, success }

/// Inline alert card with an action (Home "One Last Step!" KYC nudge, errors, tips).
class MizAlertBanner extends StatelessWidget {
  const MizAlertBanner({
    super.key,
    required this.title,
    this.message,
    this.tone = MizBannerTone.error,
    this.actionLabel,
    this.onAction,
    this.onClose,
    this.icon,
  });
  final String title;
  final String? message;
  final MizBannerTone tone;
  final String? actionLabel;
  final VoidCallback? onAction;
  final VoidCallback? onClose;
  final IconData? icon;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final (bg, border, fg, defIcon) = switch (tone) {
      MizBannerTone.error => (MizColors.error50, MizColors.error100, MizColors.error500, Iconsax.danger_copy),
      MizBannerTone.warning => (MizColors.warning50, const Color(0xFFFEDF89), MizColors.warning700, Iconsax.warning_2_copy),
      MizBannerTone.success => (MizColors.success50, const Color(0xFFB7E4C4), MizColors.success700, Iconsax.tick_circle_copy),
      MizBannerTone.info => (MizColors.primary50, MizColors.primary200, MizColors.primary600, Iconsax.info_circle_copy),
    };
    return Semantics(
      container: true,
      liveRegion: tone == MizBannerTone.error,
      child: Container(
        padding: const EdgeInsets.all(MizSpacing.s3),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(MizRadius.lg),
          border: Border.all(color: border),
        ),
        child: Row(
          children: [
            Icon(icon ?? defIcon, color: fg, size: 22),
            const SizedBox(width: MizSpacing.s3),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w700, color: MizColors.gray900),
                  ),
                  if (message != null) Text(message!, style: miz.text.sm.copyWith(color: MizColors.gray600)),
                ],
              ),
            ),
            if (actionLabel != null) ...[
              const SizedBox(width: MizSpacing.s2),
              OutlinedButton(
                onPressed: onAction,
                style: OutlinedButton.styleFrom(
                  backgroundColor: MizColors.white,
                  foregroundColor: MizColors.gray900,
                  minimumSize: const Size(0, 36),
                  padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3),
                  side: const BorderSide(color: MizColors.gray200),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.md)),
                ),
                child: Text(actionLabel!, style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
              ),
            ],
            if (onClose != null) IconButton(tooltip: 'Dismiss', onPressed: onClose, icon: const Icon(Icons.close, size: 18)),
          ],
        ),
      ),
    );
  }
}

/// "News and offers" carousel with page dots. Auto-advances every [interval] unless reduced
/// motion is on or the user is touching it.
class MizPromoCarousel extends StatefulWidget {
  const MizPromoCarousel({super.key, required this.pages, this.height = 150, this.interval = const Duration(seconds: 5), this.title});
  final List<Widget> pages;
  final double height;
  final Duration interval;
  final String? title;

  @override
  State<MizPromoCarousel> createState() => _MizPromoCarouselState();
}

class _MizPromoCarouselState extends State<MizPromoCarousel> {
  final _pc = PageController(viewportFraction: 0.92);
  int _page = 0;
  Timer? _timer;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _timer?.cancel();
    if (!MizMotion.of(context).reduced && widget.pages.length > 1) {
      _timer = Timer.periodic(widget.interval, (_) {
        if (!_pc.hasClients) return;
        final next = (_page + 1) % widget.pages.length;
        _pc.animateToPage(next, duration: const Duration(milliseconds: 450), curve: MizEasing.standard);
      });
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pc.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (widget.title != null)
          Padding(
            padding: const EdgeInsets.only(bottom: MizSpacing.s3),
            child: Text(
              widget.title!,
              style: context.miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
            ),
          ),
        SizedBox(
          height: widget.height,
          child: Listener(
            onPointerDown: (_) => _timer?.cancel(),
            child: PageView.builder(
              controller: _pc,
              padEnds: false,
              itemCount: widget.pages.length,
              onPageChanged: (i) => setState(() => _page = i),
              itemBuilder: (_, i) => Padding(
                padding: const EdgeInsetsDirectional.only(end: MizSpacing.s2),
                child: ClipRRect(borderRadius: BorderRadius.circular(MizRadius.lg), child: widget.pages[i]),
              ),
            ),
          ),
        ),
        const SizedBox(height: MizSpacing.s3),
        Semantics(
          label: 'Page ${_page + 1} of ${widget.pages.length}',
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              for (var i = 0; i < widget.pages.length; i++)
                AnimatedContainer(
                  duration: motion.base,
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  width: i == _page ? 16 : 6,
                  height: 6,
                  decoration: BoxDecoration(color: i == _page ? MizColors.primary600 : MizColors.gray200, borderRadius: BorderRadius.circular(3)),
                ),
            ],
          ),
        ),
      ],
    );
  }
}

/// A ready-made promo slide: gradient, headline, sub-text and an icon.
class MizPromoSlide extends StatelessWidget {
  const MizPromoSlide({
    super.key,
    required this.title,
    this.subtitle,
    this.icon = Iconsax.discount_shape_copy,
    this.colors = const [MizColors.primary600, MizColors.primary500],
    this.onTap,
  });
  final String title;
  final String? subtitle;
  final IconData icon;
  final List<Color> colors;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Material(
      child: Ink(
        decoration: BoxDecoration(
          gradient: LinearGradient(colors: colors, begin: AlignmentDirectional.topStart, end: AlignmentDirectional.bottomEnd),
        ),
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(MizSpacing.s4),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: miz.text.xl.copyWith(fontWeight: FontWeight.w700, color: MizColors.secondary400),
                      ),
                      if (subtitle != null) ...[const SizedBox(height: 4), Text(subtitle!, style: miz.text.sm.copyWith(color: MizColors.white))],
                    ],
                  ),
                ),
                Icon(icon, size: 64, color: MizColors.white.withValues(alpha: 0.85)),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Quick amount chips under an amount field (Figma: Components › suggestion 500 / 1000 / 2000).
class MizAmountSuggestions extends StatelessWidget {
  const MizAmountSuggestions({super.key, this.amounts = const [500, 1000, 2000], this.selected, required this.onSelected, this.currency = 'DZD'});
  final List<double> amounts;
  final double? selected;
  final ValueChanged<double> onSelected;
  final String currency;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Row(
      children: [
        for (var i = 0; i < amounts.length; i++) ...[
          if (i > 0) const SizedBox(width: MizSpacing.s2),
          Expanded(
            child: Semantics(
              button: true,
              selected: amounts[i] == selected,
              child: GestureDetector(
                onTap: () {
                  HapticFeedback.selectionClick();
                  onSelected(amounts[i]);
                },
                child: AnimatedContainer(
                  duration: motion.base,
                  height: 36,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: amounts[i] == selected ? MizColors.primary600 : MizColors.gray50,
                    borderRadius: BorderRadius.circular(MizRadius.md),
                    border: Border.all(color: amounts[i] == selected ? MizColors.primary600 : MizColors.gray200),
                  ),
                  child: Text(
                    mizFormatAmount(amounts[i], currency: ' $currency').replaceAll('.00', ''),
                    style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: amounts[i] == selected ? MizColors.white : MizColors.gray800),
                  ),
                ),
              ),
            ),
          ),
        ],
      ],
    );
  }
}

/// Round floating wallet button (Figma "floating action button"). Gently bobs on first show.
class MizFab extends StatelessWidget {
  const MizFab({super.key, this.icon = Iconsax.empty_wallet_change_copy, required this.onPressed, this.tooltip = 'Wallet'});
  final IconData icon;
  final VoidCallback onPressed;
  final String tooltip;

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: tooltip,
      child: Material(
        color: MizColors.primary600,
        shape: const CircleBorder(side: BorderSide(color: MizColors.white, width: 3)),
        elevation: 4,
        shadowColor: const Color(0x401F4E67),
        child: InkWell(
          customBorder: const CircleBorder(),
          onTap: () {
            HapticFeedback.lightImpact();
            onPressed();
          },
          child: SizedBox(width: 56, height: 56, child: Icon(icon, color: MizColors.white)),
        ),
      ),
    );
  }
}

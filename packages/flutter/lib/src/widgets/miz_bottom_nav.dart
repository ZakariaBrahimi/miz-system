import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// One bottom-nav destination. Iconsax pairs: outline `Iconsax.home_2_copy`, bold `Iconsax.home_2`.
class MizNavItem {
  const MizNavItem({required this.icon, required this.activeIcon, required this.label});
  final IconData icon;
  final IconData activeIcon;
  final String label;
}

/// Figma: app "nav bar 1" (612:8098) — 70px, white, Gray 100 top border, 20px icons,
/// 12px labels; active = bold icon + Primary 600 bold label, inactive Gray 400.
///
/// Improvements: icon cross-fades outline → bold, an indicator slides to the active tab,
/// selection haptic, inactive labels Gray 500 (Gray 400 on white is 2.6:1).
class MizBottomNav extends StatelessWidget {
  const MizBottomNav({super.key, required this.items, required this.currentIndex, required this.onTap});
  final List<MizNavItem> items;
  final int currentIndex;
  final ValueChanged<int> onTap;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Container(
      decoration: const BoxDecoration(
        color: MizColors.white,
        border: Border(top: BorderSide(color: MizColors.gray100)),
        boxShadow: [BoxShadow(color: Color(0x03000000), offset: Offset(0, -4), blurRadius: 5)],
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 70,
          child: LayoutBuilder(
            builder: (context, c) {
              final w = (c.maxWidth - MizSpacing.s8) / items.length;
              final rtl = Directionality.of(context) == TextDirection.rtl;
              final x = MizSpacing.s4 + w * (rtl ? items.length - 1 - currentIndex : currentIndex) + w / 2 - 12;
              return Stack(
                children: [
                  AnimatedPositioned(
                    duration: motion.base,
                    curve: motion.standard,
                    left: x,
                    top: 0,
                    child: Container(
                      width: 24,
                      height: 3,
                      decoration: const BoxDecoration(
                        color: MizColors.primary600,
                        borderRadius: BorderRadius.vertical(bottom: Radius.circular(3)),
                      ),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4, vertical: MizSpacing.s3),
                    child: Row(
                      children: [
                        for (var i = 0; i < items.length; i++)
                          Expanded(
                            child: Semantics(
                              selected: i == currentIndex,
                              button: true,
                              label: items[i].label,
                              child: InkResponse(
                                onTap: () {
                                  if (i != currentIndex) HapticFeedback.selectionClick();
                                  onTap(i);
                                },
                                radius: 32,
                                child: Column(
                                  mainAxisAlignment: MainAxisAlignment.center,
                                  children: [
                                    AnimatedSwitcher(
                                      duration: motion.base,
                                      transitionBuilder: (child, a) => ScaleTransition(
                                        scale: Tween(begin: 0.8, end: 1.0).animate(a),
                                        child: FadeTransition(opacity: a, child: child),
                                      ),
                                      child: Icon(
                                        i == currentIndex ? items[i].activeIcon : items[i].icon,
                                        key: ValueKey(i == currentIndex),
                                        size: 20,
                                        color: i == currentIndex ? MizColors.primary600 : MizColors.gray500,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    AnimatedDefaultTextStyle(
                                      duration: motion.fast,
                                      style: miz.text.sm.copyWith(
                                        color: i == currentIndex ? MizColors.primary600 : MizColors.gray500,
                                        fontWeight: i == currentIndex ? FontWeight.w700 : FontWeight.w500,
                                        height: 20 / 12,
                                      ),
                                      child: Text(items[i].label, maxLines: 1, overflow: TextOverflow.ellipsis),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

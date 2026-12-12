import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// One tab: a label and an optional count pill (e.g. "Requests ③").
@immutable
class MizTab {
  const MizTab(this.label, {this.count});
  final String label;
  final int? count;
}

enum MizSegmentedStyle {
  /// Selected tab gets a Primary 50 fill (Activity: Transactions / Requests).
  filled,

  /// Selected tab gets a Primary outline (Send Money: Phone Number / Mizaniya ID / Contact;
  /// My Requests: Pending / Rejected).
  outlined,
}

/// Segmented tabs with a sliding selection. Figma: Activity header, Send Money, My Requests.
class MizSegmentedTabs extends StatelessWidget {
  const MizSegmentedTabs({super.key, required this.tabs, required this.index, required this.onChanged, this.style = MizSegmentedStyle.filled});
  final List<MizTab> tabs;
  final int index;
  final ValueChanged<int> onChanged;
  final MizSegmentedStyle style;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final outlined = style == MizSegmentedStyle.outlined;
    return Container(
      height: outlined ? 40 : 36,
      padding: EdgeInsets.all(outlined ? 2 : 0),
      decoration: BoxDecoration(color: outlined ? MizColors.white : Colors.transparent, borderRadius: BorderRadius.circular(MizRadius.md)),
      child: LayoutBuilder(
        builder: (context, c) {
          final w = c.maxWidth / tabs.length;
          return Stack(
            children: [
              AnimatedPositionedDirectional(
                duration: motion.base,
                curve: motion.standard,
                start: index * w,
                top: 0,
                bottom: 0,
                width: w,
                child: Container(
                  decoration: BoxDecoration(
                    color: MizColors.primary50,
                    borderRadius: BorderRadius.circular(MizRadius.md),
                    border: outlined ? Border.all(color: MizColors.primary500) : null,
                  ),
                ),
              ),
              Row(
                children: [
                  for (var i = 0; i < tabs.length; i++)
                    Expanded(
                      child: Semantics(
                        selected: i == index,
                        button: true,
                        child: InkWell(
                          borderRadius: BorderRadius.circular(MizRadius.md),
                          onTap: () {
                            if (i == index) return;
                            HapticFeedback.selectionClick();
                            onChanged(i);
                          },
                          child: Center(
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                AnimatedDefaultTextStyle(
                                  duration: motion.base,
                                  style: miz.text.md.copyWith(
                                    fontWeight: i == index ? FontWeight.w600 : FontWeight.w400,
                                    color: i == index ? MizColors.primary600 : MizColors.gray500,
                                  ),
                                  child: Text(tabs[i].label, maxLines: 1, overflow: TextOverflow.ellipsis),
                                ),
                                if (tabs[i].count != null) ...[const SizedBox(width: 6), MizCountPill(tabs[i].count!)],
                              ],
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Small green count bubble (Figma: "Requests ③").
class MizCountPill extends StatelessWidget {
  const MizCountPill(this.count, {super.key, this.color = MizColors.success500});
  final int count;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    return AnimatedSwitcher(
      duration: motion.base,
      transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
      child: Container(
        key: ValueKey(count),
        constraints: const BoxConstraints(minWidth: 16),
        height: 16,
        padding: const EdgeInsets.symmetric(horizontal: 4),
        alignment: Alignment.center,
        decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(8)),
        child: Text(
          count > 99 ? '99+' : '$count',
          style: context.miz.text.xs.copyWith(color: MizColors.white, fontWeight: FontWeight.w700, height: 1),
        ),
      ),
    );
  }
}

/// Text tabs with a sliding underline (Notifications: Notification / OTP History).
class MizUnderlineTabs extends StatelessWidget {
  const MizUnderlineTabs({super.key, required this.tabs, required this.index, required this.onChanged});
  final List<MizTab> tabs;
  final int index;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return SizedBox(
      height: 44,
      child: LayoutBuilder(
        builder: (context, c) {
          final w = c.maxWidth / tabs.length;
          return Stack(
            children: [
              const Positioned.fill(
                child: Align(
                  alignment: Alignment.bottomCenter,
                  child: Divider(height: 1, thickness: 1, color: MizColors.gray100),
                ),
              ),
              AnimatedPositionedDirectional(
                duration: motion.base,
                curve: motion.standard,
                start: index * w,
                bottom: 0,
                width: w,
                height: 2,
                child: Container(color: MizColors.primary600),
              ),
              Row(
                children: [
                  for (var i = 0; i < tabs.length; i++)
                    Expanded(
                      child: Semantics(
                        selected: i == index,
                        button: true,
                        child: InkWell(
                          onTap: () => i == index ? null : onChanged(i),
                          child: Center(
                            child: AnimatedDefaultTextStyle(
                              duration: motion.base,
                              style: miz.text.md.copyWith(
                                fontWeight: i == index ? FontWeight.w600 : FontWeight.w400,
                                color: i == index ? MizColors.primary600 : MizColors.gray500,
                              ),
                              child: Text(tabs[i].label),
                            ),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ],
          );
        },
      ),
    );
  }
}

/// Scrollable chips; one selected (filters such as Show all / Read / Unread or
/// Received Money / Reward / Top-Up).
class MizFilterChips extends StatelessWidget {
  const MizFilterChips({super.key, required this.chips, required this.index, required this.onChanged, this.padding = EdgeInsets.zero, this.dense = false});
  final List<MizTab> chips;
  final int index;
  final ValueChanged<int> onChanged;
  final EdgeInsetsGeometry padding;

  /// Smaller chips (32px, 12px text) for toolbars.
  final bool dense;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final label = dense ? miz.text.sm : miz.text.md;
    return SizedBox(
      height: dense ? 32 : 36,
      child: ListView.separated(
        padding: padding,
        scrollDirection: Axis.horizontal,
        itemCount: chips.length,
        separatorBuilder: (_, _) => const SizedBox(width: MizSpacing.s2),
        itemBuilder: (context, i) {
          final on = i == index;
          return Semantics(
            selected: on,
            button: true,
            child: GestureDetector(
              onTap: () {
                if (on) return;
                HapticFeedback.selectionClick();
                onChanged(i);
              },
              child: AnimatedContainer(
                duration: motion.base,
                curve: motion.standard,
                padding: EdgeInsets.symmetric(horizontal: dense ? MizSpacing.s2 + 2 : MizSpacing.s3),
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: on ? MizColors.primary50 : MizColors.white,
                  borderRadius: BorderRadius.circular(MizRadius.md),
                  border: Border.all(color: on ? MizColors.primary500 : MizColors.gray200),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      chips[i].label,
                      style: label.copyWith(color: on ? MizColors.primary600 : MizColors.gray700, fontWeight: on ? FontWeight.w500 : FontWeight.w400),
                    ),
                    if (chips[i].count != null) ...[
                      const SizedBox(width: 6),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                        decoration: BoxDecoration(color: on ? MizColors.white : MizColors.gray100, borderRadius: BorderRadius.circular(6)),
                        child: Text(
                          '${chips[i].count}',
                          style: miz.text.xs.copyWith(color: MizColors.gray700, fontWeight: FontWeight.w600),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

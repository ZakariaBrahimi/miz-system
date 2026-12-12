import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_tabs.dart';

/// Notification row (Figma Notifications): icon in a circle, bold title, two-line body with an
/// inline link ("View more", "Open link", "View receipt"), time. Unread rows get a Primary 50
/// fill; swiping marks as read when [onDismiss] is set.
class MizNotificationTile extends StatelessWidget {
  const MizNotificationTile({
    super.key,
    required this.title,
    required this.body,
    required this.time,
    this.icon = Iconsax.notification_copy,
    this.leading,
    this.unread = false,
    this.linkLabel,
    this.onLink,
    this.onTap,
    this.onDismiss,
    this.index,
  });
  final String title;
  final String body;
  final String time;
  final IconData icon;
  final Widget? leading;
  final bool unread;
  final String? linkLabel;
  final VoidCallback? onLink;
  final VoidCallback? onTap;
  final VoidCallback? onDismiss;
  final int? index;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    Widget tile = AnimatedContainer(
      duration: motion.base,
      decoration: BoxDecoration(color: unread ? MizColors.primary50 : MizColors.white, borderRadius: BorderRadius.circular(MizRadius.md)),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(MizRadius.md),
        child: Padding(
          padding: const EdgeInsets.all(MizSpacing.s3),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              leading ??
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: MizColors.white,
                      shape: BoxShape.circle,
                      border: Border.all(color: MizColors.gray100),
                    ),
                    child: Icon(icon, size: 20, color: MizColors.primary600),
                  ),
              const SizedBox(width: MizSpacing.s3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Text(
                            title,
                            style: miz.text.md.copyWith(fontWeight: unread ? FontWeight.w700 : FontWeight.w600, color: MizColors.gray900),
                          ),
                        ),
                        Text(time, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text.rich(
                      TextSpan(
                        text: body,
                        children: [
                          if (linkLabel != null)
                            TextSpan(
                              text: ' $linkLabel',
                              style: const TextStyle(color: MizColors.primary600, fontWeight: FontWeight.w600),
                              recognizer: onLink == null ? null : (TapGestureRecognizer()..onTap = onLink),
                            ),
                        ],
                      ),
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
    tile = Semantics(label: unread ? 'Unread' : null, child: tile);
    if (onDismiss != null) {
      tile = Dismissible(
        key: ValueKey('$title$time$body'),
        direction: DismissDirection.endToStart,
        onDismissed: (_) => onDismiss!(),
        background: Container(
          alignment: AlignmentDirectional.centerEnd,
          padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4),
          decoration: BoxDecoration(color: MizColors.success50, borderRadius: BorderRadius.circular(MizRadius.md)),
          child: const Icon(Iconsax.tick_circle_copy, color: MizColors.success500),
        ),
        child: tile,
      );
    }
    if (index == null || motion.reduced) return tile;
    return tile.animate(delay: (50 * index!).ms).fadeIn(duration: 240.ms).slideY(begin: 0.1, end: 0);
  }
}

/// Toolbar above the notification list: Show all (count) / Read / Unread and "Mark all as read".
class MizNotificationToolbar extends StatelessWidget {
  const MizNotificationToolbar({super.key, required this.filter, required this.onFilter, this.total, this.onMarkAllRead});

  /// 0 = Show all, 1 = Read, 2 = Unread.
  final int filter;
  final ValueChanged<int> onFilter;
  final int? total;
  final VoidCallback? onMarkAllRead;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: MizFilterChips(
            chips: [
              MizTab('Show all', count: total),
              const MizTab('Read'),
              const MizTab('Unread'),
            ],
            index: filter,
            onChanged: onFilter,
            dense: true,
          ),
        ),
        if (onMarkAllRead != null)
          TextButton.icon(
            onPressed: onMarkAllRead,
            style: TextButton.styleFrom(foregroundColor: MizColors.gray900, padding: const EdgeInsets.symmetric(horizontal: 6)),
            icon: const Icon(Iconsax.direct_inbox_copy, size: 16),
            label: Text('Mark all as read', style: context.miz.text.sm.copyWith(fontWeight: FontWeight.w500)),
          ),
      ],
    );
  }
}

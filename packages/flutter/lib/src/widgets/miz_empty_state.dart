import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_button.dart';

enum MizEmptyTone { empty, error, offline }

/// Empty / error state (Figma: Notifications empty + error, Marketplace error, Cards "No Cards").
class MizEmptyState extends StatelessWidget {
  const MizEmptyState({super.key, required this.title, this.message, this.icon, this.tone = MizEmptyTone.empty, this.actionLabel, this.onAction});
  final String title;
  final String? message;
  final IconData? icon;
  final MizEmptyTone tone;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final (bg, fg, defIcon) = switch (tone) {
      MizEmptyTone.empty => (MizColors.primary50, MizColors.primary500, Iconsax.box_copy),
      MizEmptyTone.error => (MizColors.error50, MizColors.error500, Iconsax.danger_copy),
      MizEmptyTone.offline => (MizColors.gray100, MizColors.gray500, Iconsax.wifi_square_copy),
    };
    Widget badge = Container(
      width: 88,
      height: 88,
      decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
      child: Icon(icon ?? defIcon, size: 40, color: fg),
    );
    if (!MizMotion.of(context).reduced) {
      badge = badge.animate().scaleXY(begin: 0.8, end: 1, duration: 360.ms, curve: Curves.easeOutBack).fadeIn(duration: 200.ms);
    }
    return Semantics(
      liveRegion: tone != MizEmptyTone.empty,
      child: Padding(
        padding: const EdgeInsets.all(MizSpacing.s6),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            badge,
            const SizedBox(height: MizSpacing.s4),
            Text(
              title,
              textAlign: TextAlign.center,
              style: miz.text.h5.copyWith(color: MizColors.gray900),
            ),
            if (message != null) ...[
              const SizedBox(height: MizSpacing.s2),
              Text(
                message!,
                textAlign: TextAlign.center,
                style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
              ),
            ],
            if (actionLabel != null) ...[
              const SizedBox(height: MizSpacing.s5),
              MizButton(
                label: actionLabel!,
                variant: tone == MizEmptyTone.empty ? MizButtonVariant.primary : MizButtonVariant.secondary,
                leadingIcon: tone == MizEmptyTone.empty ? null : Iconsax.refresh_copy,
                onPressed: onAction,
              ),
            ],
          ],
        ),
      ),
    );
  }
}

/// Confirm dialog in the brand style (Logout, Delete account, Remove card).
/// Resolves `true` on confirm.
Future<bool?> showMizConfirmDialog(
  BuildContext context, {
  required String title,
  String? message,
  String confirmLabel = 'Confirm',
  String cancelLabel = 'Cancel',
  bool destructive = false,
  IconData? icon,
}) {
  return showDialog<bool>(
    context: context,
    builder: (c) {
      final miz = c.miz;
      return Dialog(
        backgroundColor: MizColors.white,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.xl)),
        child: Padding(
          padding: const EdgeInsets.all(MizSpacing.s5),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (icon != null || destructive) ...[
                Container(
                  width: 56,
                  height: 56,
                  decoration: BoxDecoration(color: destructive ? MizColors.error50 : MizColors.primary50, shape: BoxShape.circle),
                  child: Icon(icon ?? Iconsax.warning_2_copy, color: destructive ? MizColors.error500 : MizColors.primary600),
                ),
                const SizedBox(height: MizSpacing.s3),
              ],
              Text(
                title,
                textAlign: TextAlign.center,
                style: miz.text.h5.copyWith(color: MizColors.gray900),
              ),
              if (message != null) ...[
                const SizedBox(height: MizSpacing.s2),
                Text(
                  message,
                  textAlign: TextAlign.center,
                  style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
                ),
              ],
              const SizedBox(height: MizSpacing.s5),
              Row(
                children: [
                  Expanded(
                    child: MizButton(label: cancelLabel, variant: MizButtonVariant.secondary, expand: true, onPressed: () => Navigator.pop(c, false)),
                  ),
                  const SizedBox(width: MizSpacing.s3),
                  Expanded(
                    child: MizButton(
                      label: confirmLabel,
                      variant: destructive ? MizButtonVariant.destructive : MizButtonVariant.primary,
                      expand: true,
                      onPressed: () => Navigator.pop(c, true),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      );
    },
  );
}

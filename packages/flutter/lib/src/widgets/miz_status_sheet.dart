import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_button.dart';
import 'miz_feedback.dart';

enum MizStatus { success, error, warning }

/// Which button closed a status sheet.
enum MizStatusAction { primary, secondary }

/// Success / failure / warning sheet with up to two buttons.
/// Returns the button that was tapped, or null if the sheet was dismissed.
///
/// ```dart
/// final action = await showMizStatusSheet(context, status: MizStatus.error, title: 'Top-up failed',
///     primaryLabel: 'Try again', secondaryLabel: 'Use another card');
/// ```
Future<MizStatusAction?> showMizStatusSheet(
  BuildContext context, {
  required MizStatus status,
  required String title,
  String? description,
  String? primaryLabel,
  String? secondaryLabel,
  Widget? child,
  bool isDismissible = true,
}) {
  return showMizBottomSheet<MizStatusAction>(
    context,
    isDismissible: isDismissible,
    enableDrag: isDismissible,
    builder: (ctx) => MizStatusContent(
      status: status,
      title: title,
      description: description,
      primaryLabel: primaryLabel,
      secondaryLabel: secondaryLabel,
      onPrimary: () => Navigator.of(ctx).pop(MizStatusAction.primary),
      onSecondary: () => Navigator.of(ctx).pop(MizStatusAction.secondary),
      child: child,
    ),
  );
}

/// The body of a status sheet, for use inside your own sheet or page.
class MizStatusContent extends StatelessWidget {
  const MizStatusContent({
    super.key,
    required this.status,
    required this.title,
    this.description,
    this.primaryLabel,
    this.onPrimary,
    this.secondaryLabel,
    this.onSecondary,
    this.child,
  });

  final MizStatus status;
  final String title;
  final String? description;
  final String? primaryLabel;
  final VoidCallback? onPrimary;
  final String? secondaryLabel;
  final VoidCallback? onSecondary;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (status == MizStatus.warning)
          Container(
            width: 72,
            height: 72,
            decoration: const BoxDecoration(color: MizColors.warning50, shape: BoxShape.circle),
            child: const Icon(Iconsax.warning_2, color: MizColors.warning700, size: 34),
          )
        else
          MizResultMark(success: status == MizStatus.success, size: 72),
        const SizedBox(height: MizSpacing.s4),
        Semantics(
          header: true,
          liveRegion: true,
          child: Text(
            title,
            textAlign: TextAlign.center,
            style: miz.text.h5.copyWith(fontWeight: miz.strongWeight, color: MizColors.gray900),
          ),
        ),
        if (description != null) ...[
          const SizedBox(height: MizSpacing.s2),
          Text(
            description!,
            textAlign: TextAlign.center,
            style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
          ),
        ],
        if (child != null) ...[const SizedBox(height: MizSpacing.s4), child!],
        const SizedBox(height: MizSpacing.s6),
        if (primaryLabel != null) MizButton(label: primaryLabel!, size: MizButtonSize.lg, expand: true, onPressed: onPrimary),
        if (secondaryLabel != null) ...[
          const SizedBox(height: MizSpacing.s2),
          MizButton(label: secondaryLabel!, variant: MizButtonVariant.secondary, size: MizButtonSize.lg, expand: true, onPressed: onSecondary),
        ],
      ],
    );
  }
}

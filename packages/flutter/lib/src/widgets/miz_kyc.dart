import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

enum MizCaptureState { empty, uploading, captured, error }

enum MizDocumentKind { idFront, idBack, passport, selfie }

/// ID / passport / selfie capture slot (Figma: Components › ID Card, selfie upload states,
/// delete front/back card). Shows a neutral illustration (never a real document), a progress
/// state, the captured image with a delete button, or an error with retry.
class MizDocumentCapture extends StatelessWidget {
  const MizDocumentCapture({
    super.key,
    required this.kind,
    this.state = MizCaptureState.empty,
    this.image,
    this.progress,
    this.label,
    this.errorText,
    this.onCapture,
    this.onDelete,
  });
  final MizDocumentKind kind;
  final MizCaptureState state;

  /// The captured photo (state == captured).
  final ImageProvider? image;

  /// 0..1 upload progress (state == uploading).
  final double? progress;
  final String? label;
  final String? errorText;
  final VoidCallback? onCapture;
  final VoidCallback? onDelete;

  String get _defaultLabel => switch (kind) {
    MizDocumentKind.idFront => 'Front of ID card',
    MizDocumentKind.idBack => 'Back of ID card',
    MizDocumentKind.passport => 'Passport photo page',
    MizDocumentKind.selfie => 'Selfie',
  };

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final selfie = kind == MizDocumentKind.selfie;
    final err = state == MizCaptureState.error;
    final color = err ? MizColors.error500 : (state == MizCaptureState.captured ? MizColors.success500 : MizColors.primary500);
    final content = switch (state) {
      MizCaptureState.captured when image != null => Image(image: image!, fit: BoxFit.cover, width: double.infinity, height: double.infinity),
      MizCaptureState.uploading => Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          const MizDotsSpinner(),
          const SizedBox(height: MizSpacing.s2),
          Text(progress == null ? 'Uploading…' : 'Uploading ${(progress! * 100).round()}%', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
          if (progress != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(32, 8, 32, 0),
              child: LinearProgressIndicator(value: progress, minHeight: 4, borderRadius: BorderRadius.circular(2)),
            ),
        ],
      ),
      _ => Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          _DocIllustration(kind: kind, color: color),
          const SizedBox(height: MizSpacing.s2),
          Text(
            label ?? _defaultLabel,
            style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
          ),
          Text(
            err ? (errorText ?? 'Photo unclear, try again') : (state == MizCaptureState.captured ? 'Captured' : 'Tap to take a photo'),
            style: miz.text.sm.copyWith(color: err ? MizColors.error500 : MizSemanticColors.textMuted),
          ),
        ],
      ),
    };
    return Semantics(
      button: state != MizCaptureState.uploading,
      label: '${label ?? _defaultLabel}, ${state.name}',
      child: AspectRatio(
        aspectRatio: selfie ? 1 : 1.58,
        child: Stack(
          children: [
            Positioned.fill(
              child: Material(
                color: err ? MizColors.error50 : MizColors.gray50,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(selfie ? 999 : MizRadius.lg),
                  side: BorderSide(color: color.withValues(alpha: state == MizCaptureState.empty ? 0.4 : 1), width: 1.5),
                ),
                clipBehavior: Clip.antiAlias,
                child: InkWell(
                  onTap: state == MizCaptureState.uploading ? null : onCapture,
                  child: AnimatedSwitcher(
                    duration: motion.base,
                    child: KeyedSubtree(key: ValueKey(state), child: content),
                  ),
                ),
              ),
            ),
            if (state == MizCaptureState.captured && onDelete != null)
              PositionedDirectional(
                top: 8,
                end: 8,
                child: Material(
                  color: MizColors.white,
                  shape: const CircleBorder(),
                  elevation: 2,
                  child: IconButton(
                    tooltip: 'Delete photo',
                    onPressed: onDelete,
                    icon: const Icon(Iconsax.trash_copy, size: 18, color: MizColors.error500),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// Generic outline drawing of a card or a face; contains no personal data.
class _DocIllustration extends StatelessWidget {
  const _DocIllustration({required this.kind, required this.color});
  final MizDocumentKind kind;
  final Color color;

  @override
  Widget build(BuildContext context) {
    if (kind == MizDocumentKind.selfie) return Icon(Iconsax.user_copy, size: 48, color: color);
    return Container(
      width: 72,
      height: 46,
      padding: const EdgeInsets.all(6),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: color, width: 1.5),
      ),
      child: Row(
        children: [
          Container(
            width: 18,
            height: 22,
            decoration: BoxDecoration(color: color.withValues(alpha: 0.25), borderRadius: BorderRadius.circular(3)),
          ),
          const SizedBox(width: 6),
          Expanded(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                for (final w in [1.0, 0.7, 0.85])
                  FractionallySizedBox(
                    widthFactor: w,
                    child: Container(height: 3, margin: const EdgeInsets.symmetric(vertical: 2), color: color.withValues(alpha: 0.35)),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// KYC guide tip list shown before capture (Figma "KYC Dialog / guide").
class MizCaptureTips extends StatelessWidget {
  const MizCaptureTips({
    super.key,
    this.tips = const ['Use the original document, not a copy', 'Make sure all corners are visible', 'Avoid glare and shadows', 'Hold the phone steady'],
  });
  final List<String> tips;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final t in tips)
          Padding(
            padding: const EdgeInsets.only(bottom: MizSpacing.s2),
            child: Row(
              children: [
                const Icon(Iconsax.tick_circle_copy, size: 18, color: MizColors.success500),
                const SizedBox(width: MizSpacing.s2),
                Expanded(
                  child: Text(t, style: miz.text.md.copyWith(color: MizColors.gray800)),
                ),
              ],
            ),
          ),
      ],
    );
  }
}

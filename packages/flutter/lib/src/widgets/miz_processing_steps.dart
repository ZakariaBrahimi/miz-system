import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

enum MizStepStatus { done, active, pending, error }

@immutable
class MizProcessingStep {
  const MizProcessingStep(this.label, this.status);
  final String label;
  final MizStepStatus status;
}

/// Spinner, title, reassurance and a live checklist while a payment is confirmed.
class MizProcessingSteps extends StatelessWidget {
  const MizProcessingSteps({super.key, required this.title, this.description, required this.steps});
  final String title;
  final String? description;
  final List<MizProcessingStep> steps;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 72,
          height: 72,
          padding: const EdgeInsets.all(18),
          decoration: const BoxDecoration(color: MizColors.primary50, shape: BoxShape.circle),
          child: CircularProgressIndicator(strokeWidth: 3, color: MizColors.primary600, value: motion.reduced ? 0.7 : null),
        ),
        const SizedBox(height: MizSpacing.s5),
        Semantics(
          header: true,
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
        const SizedBox(height: MizSpacing.s6),
        Semantics(
          liveRegion: true,
          child: Container(
            padding: const EdgeInsets.all(MizSpacing.s4),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(MizRadius.xl),
              border: Border.all(color: MizColors.gray200),
            ),
            child: Column(
              children: [
                for (var i = 0; i < steps.length; i++) ...[if (i > 0) const SizedBox(height: MizSpacing.s3), _StepRow(step: steps[i])],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _StepRow extends StatelessWidget {
  const _StepRow({required this.step});
  final MizProcessingStep step;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final icon = switch (step.status) {
      MizStepStatus.done => const Icon(Iconsax.tick_circle, color: MizColors.success500, size: 20),
      MizStepStatus.error => const Icon(Iconsax.close_circle, color: MizColors.error500, size: 20),
      MizStepStatus.pending => const Icon(Iconsax.record_copy, color: MizColors.gray300, size: 20),
      MizStepStatus.active => Padding(
        padding: const EdgeInsets.all(2),
        child: SizedBox.square(
          dimension: 16,
          child: CircularProgressIndicator(strokeWidth: 2, color: MizColors.primary600, value: motion.reduced ? 0.7 : null),
        ),
      ),
    };
    final color = switch (step.status) {
      MizStepStatus.pending => MizSemanticColors.textMuted,
      MizStepStatus.error => MizColors.error500,
      _ => MizColors.gray900,
    };
    final state = switch (step.status) {
      MizStepStatus.done => 'done',
      MizStepStatus.active => 'in progress',
      MizStepStatus.pending => 'waiting',
      MizStepStatus.error => 'failed',
    };
    return Semantics(
      label: '${step.label}, $state',
      excludeSemantics: true,
      child: Row(
        children: [
          AnimatedSwitcher(
            duration: motion.base,
            child: KeyedSubtree(key: ValueKey(step.status), child: icon),
          ),
          const SizedBox(width: MizSpacing.s3),
          Expanded(
            child: Text(
              step.label,
              style: miz.text.md.copyWith(color: color, fontWeight: step.status == MizStepStatus.active ? FontWeight.w500 : null),
            ),
          ),
        ],
      ),
    );
  }
}

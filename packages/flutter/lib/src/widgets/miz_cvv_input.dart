import 'package:flutter/material.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_otp_field.dart';

/// 3 hidden boxes plus a hint showing where the CVV is printed. Built on [MizOtpField].
class MizCvvInput extends StatelessWidget {
  const MizCvvInput({super.key, this.onCompleted, this.onChanged, this.errorText, this.last4, this.autofocus = true});
  final ValueChanged<String>? onCompleted;
  final ValueChanged<String>? onChanged;
  final String? errorText;

  /// Shown in the hint: "...on the back of your card ending in 2378."
  final String? last4;
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 200),
          child: MizOtpField(
            length: 3,
            obscure: true,
            autofocus: autofocus,
            semanticLabel: 'CVV, 3 digits',
            onChanged: onChanged,
            onCompleted: onCompleted,
            status: errorText != null ? MizOtpStatus.error : MizOtpStatus.idle,
            errorText: errorText,
          ),
        ),
        const SizedBox(height: MizSpacing.s4),
        Container(
          padding: const EdgeInsets.all(MizSpacing.s3),
          decoration: BoxDecoration(color: MizColors.gray50, borderRadius: BorderRadius.circular(MizRadius.lg)),
          child: Row(
            children: [
              const _CardBack(),
              const SizedBox(width: MizSpacing.s3),
              Expanded(
                child: Text(
                  'The 3-digit code printed on the back of your card${last4 != null ? ' ending in $last4' : ''}.',
                  style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _CardBack extends StatelessWidget {
  const _CardBack();

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: Container(
        width: 48,
        height: 32,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(5),
          gradient: const LinearGradient(colors: [Color(0xFFE2B93B), Color(0xFFB98B12)]),
        ),
        child: Column(
          children: [
            const SizedBox(height: 5),
            Container(height: 6, color: MizColors.gray800),
            const SizedBox(height: 4),
            Align(
              alignment: AlignmentDirectional.centerEnd,
              child: Container(
                margin: const EdgeInsetsDirectional.only(end: 4),
                padding: const EdgeInsets.symmetric(horizontal: 3),
                decoration: BoxDecoration(
                  color: MizColors.white,
                  borderRadius: BorderRadius.circular(2),
                  border: Border.all(color: MizColors.error500),
                ),
                child: const Text(
                  '123',
                  style: TextStyle(fontSize: 7, fontWeight: FontWeight.w700, color: MizColors.error500, height: 1.3),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

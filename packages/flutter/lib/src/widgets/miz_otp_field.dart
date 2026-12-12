import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

enum MizOtpStatus { idle, success, error }

/// Figma: Components › Code OTP (app 166:982): six 50×50 boxes, 12px gap, Gray 50 fill,
/// active box outlined in Secondary 500, error boxes red with "Incorrect code" message.
///
/// Improvements: SMS one-time-code autofill + paste, auto-advance, active box glow (the 1px yellow
/// border alone was ~1.2:1 against Gray 50), digits pop in, error shake + haptic, success turns green.
class MizOtpField extends StatefulWidget {
  const MizOtpField({
    super.key,
    this.length = 6,
    this.onCompleted,
    this.onChanged,
    this.status = MizOtpStatus.idle,
    this.errorText,
    this.autofocus = true,
    this.obscure = false,
    this.semanticLabel,
  });

  final int length;
  final ValueChanged<String>? onCompleted;
  final ValueChanged<String>? onChanged;
  final MizOtpStatus status;
  final String? errorText;
  final bool autofocus;

  /// Shows a dot instead of each digit (CVV, PIN).
  final bool obscure;

  /// Screen reader label. Defaults to "Verification code, N digits".
  final String? semanticLabel;

  @override
  State<MizOtpField> createState() => _MizOtpFieldState();
}

class _MizOtpFieldState extends State<MizOtpField> {
  final _controller = TextEditingController();
  final _focus = FocusNode();
  int _shake = 0;

  @override
  void initState() {
    super.initState();
    _focus.addListener(() => setState(() {}));
  }

  @override
  void didUpdateWidget(MizOtpField old) {
    super.didUpdateWidget(old);
    if (widget.status == MizOtpStatus.error && old.status != MizOtpStatus.error) {
      _shake++;
      HapticFeedback.heavyImpact();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final code = _controller.text;
    final isError = widget.status == MizOtpStatus.error;
    final isSuccess = widget.status == MizOtpStatus.success;

    Widget box(int i) {
      final filled = i < code.length;
      final active = _focus.hasFocus && i == math.min(code.length, widget.length - 1) && !isSuccess;
      final border = isError
          ? MizColors.error500
          : isSuccess
          ? MizColors.success500
          : active
          ? MizColors.secondary500
          : MizColors.gray200;
      return Expanded(
        child: AspectRatio(
          aspectRatio: 1,
          child: AnimatedContainer(
            duration: motion.base,
            curve: motion.standard,
            constraints: const BoxConstraints(maxWidth: 56),
            decoration: BoxDecoration(
              color: isError ? MizColors.error50 : (isSuccess ? MizColors.success50 : MizColors.gray50),
              borderRadius: BorderRadius.circular(MizRadius.md),
              border: Border.all(color: border, width: active || isError ? 2 : 1),
              boxShadow: active ? [BoxShadow(color: MizColors.secondary500.withValues(alpha: 0.35), blurRadius: 8, spreadRadius: 1)] : null,
            ),
            alignment: Alignment.center,
            child: filled
                ? Text(
                    widget.obscure ? '•' : code[i],
                    style: miz.text.h5.copyWith(fontWeight: FontWeight.w500, color: MizColors.black),
                  ).animate(key: ValueKey('$i${code[i]}')).scaleXY(begin: 0.6, end: 1, duration: motion.fast, curve: motion.pop).fadeIn(duration: motion.fast)
                : active
                ? Container(
                    width: 1.5,
                    height: 22,
                    color: MizColors.primary600,
                  ).animate(onPlay: (c) => motion.reduced ? null : c.repeat(reverse: true)).fade(begin: 1, end: 0, duration: 500.ms)
                : null,
          ),
        ),
      );
    }

    return Semantics(
      label: widget.semanticLabel ?? 'Verification code, ${widget.length} digits',
      textField: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Stack(
            children: [
              // Invisible field drives input, paste and SMS autofill.
              Positioned.fill(
                child: Opacity(
                  opacity: 0,
                  child: TextField(
                    controller: _controller,
                    focusNode: _focus,
                    autofocus: widget.autofocus,
                    keyboardType: TextInputType.number,
                    autofillHints: const [AutofillHints.oneTimeCode],
                    maxLength: widget.length,
                    showCursor: false,
                    enableInteractiveSelection: false,
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                    onChanged: (v) {
                      setState(() {});
                      HapticFeedback.selectionClick();
                      widget.onChanged?.call(v);
                      if (v.length == widget.length) widget.onCompleted?.call(v);
                    },
                  ),
                ),
              ),
              GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => _focus.requestFocus(),
                child: Row(
                  children: [
                    for (var i = 0; i < widget.length; i++) ...[if (i > 0) const SizedBox(width: MizSpacing.s3), box(i)],
                  ],
                ),
              ),
            ],
          ).animate(key: ValueKey(_shake), autoPlay: _shake > 0).shakeX(hz: 6, amount: 5, duration: motion.reduced ? Duration.zero : 360.ms),
          MizAnimatedSize(
            child: isError && widget.errorText != null
                ? Padding(
                    padding: const EdgeInsets.only(top: MizSpacing.s2),
                    child: Row(
                      children: [
                        const Icon(Iconsax.info_circle_copy, size: 16, color: MizColors.error500),
                        const SizedBox(width: MizSpacing.s2),
                        Expanded(
                          child: Text(widget.errorText!, style: miz.text.md.copyWith(color: MizColors.error500)),
                        ),
                      ],
                    ).animate().fadeIn(duration: motion.base).slideY(begin: -0.3, end: 0),
                  )
                : const SizedBox(width: double.infinity),
          ),
        ],
      ),
    );
  }
}

/// "Resend code" link with a countdown ring (Figma Timer component, partner 2115:119595).
class MizResendCode extends StatefulWidget {
  const MizResendCode({super.key, required this.onResend, this.seconds = 60, this.label = 'Resend code', this.waitingLabel = 'Resend in'});
  final VoidCallback onResend;
  final int seconds;
  final String label;
  final String waitingLabel;

  @override
  State<MizResendCode> createState() => _MizResendCodeState();
}

class _MizResendCodeState extends State<MizResendCode> {
  late int _left = widget.seconds;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _start();
  }

  void _start() {
    _timer?.cancel();
    setState(() => _left = widget.seconds);
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (_left <= 1) t.cancel();
      setState(() => _left = math.max(0, _left - 1));
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    if (_left == 0) {
      return TextButton(
        onPressed: () {
          widget.onResend();
          _start();
        },
        child: Text(widget.label),
      );
    }
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: 18,
          height: 18,
          child: TweenAnimationBuilder<double>(
            tween: Tween(begin: _left / widget.seconds, end: (_left - 1).clamp(0, widget.seconds) / widget.seconds),
            duration: const Duration(seconds: 1),
            builder: (_, v, _) => CircularProgressIndicator(value: v, strokeWidth: 2, color: MizColors.primary500, backgroundColor: MizColors.gray100),
          ),
        ),
        const SizedBox(width: MizSpacing.s2),
        Text(
          '${widget.waitingLabel} 0:${_left.toString().padLeft(2, '0')}',
          style: miz.text.md.copyWith(color: MizSemanticColors.textMuted, fontFeatures: const [FontFeature.tabularFigures()]),
        ),
      ],
    );
  }
}

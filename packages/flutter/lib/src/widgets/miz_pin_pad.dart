import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_keypad.dart';

/// PIN dots + the on-screen keypad. Calls [onCompleted] on the last digit (auto-submit).
/// When [errorText] changes to a new message, the dots shake and the PIN clears for a new try.
class MizPinPad extends StatefulWidget {
  const MizPinPad({
    super.key,
    this.length = 4,
    required this.onCompleted,
    this.errorText,
    this.enabled = true,
    this.onBiometric,
    this.biometricIcon = Iconsax.finger_scan_copy,
  });

  final int length;
  final ValueChanged<String> onCompleted;
  final String? errorText;

  /// Turn off while the PIN is being checked.
  final bool enabled;

  /// Shows a biometric key in the bottom-left slot.
  final VoidCallback? onBiometric;
  final IconData biometricIcon;

  @override
  State<MizPinPad> createState() => _MizPinPadState();
}

class _MizPinPadState extends State<MizPinPad> {
  String _pin = '';
  int _errorKey = 0;

  @override
  void didUpdateWidget(MizPinPad old) {
    super.didUpdateWidget(old);
    if (widget.errorText != null && widget.errorText != old.errorText) {
      _pin = '';
      _errorKey++;
    }
  }

  void _digit(String d) {
    if (!widget.enabled || _pin.length >= widget.length) return;
    setState(() => _pin += d);
    if (_pin.length == widget.length) widget.onCompleted(_pin);
  }

  void _delete() {
    if (!widget.enabled || _pin.isEmpty) return;
    setState(() => _pin = _pin.substring(0, _pin.length - 1));
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final showError = widget.errorText != null && _pin.isEmpty;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        MizPinDots(length: widget.length, filled: _pin.length, error: showError, errorKey: _errorKey),
        SizedBox(
          height: 40,
          child: Center(
            child: showError
                ? Text(
                    widget.errorText!,
                    textAlign: TextAlign.center,
                    style: miz.text.sm.copyWith(color: MizColors.error500),
                  ).animate(key: ValueKey(_errorKey)).fadeIn(duration: motion.base)
                : null,
          ),
        ),
        MizKeypad(
          onDigit: _digit,
          onDelete: _delete,
          onClear: () => setState(() => _pin = ''),
          biometricIcon: widget.onBiometric != null ? widget.biometricIcon : null,
          onBiometric: widget.onBiometric,
        ),
      ],
    );
  }
}

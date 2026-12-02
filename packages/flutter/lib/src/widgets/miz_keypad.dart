import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Figma: app custom keypad ("Key", "Dot Key", "Remove Key") used for amounts and PIN.
/// Improvements: press scale + light haptic, long-press delete clears, optional biometric key.
class MizKeypad extends StatelessWidget {
  const MizKeypad({super.key, required this.onDigit, required this.onDelete, this.onDot, this.onClear, this.biometricIcon, this.onBiometric});

  final ValueChanged<String> onDigit;
  final VoidCallback onDelete;

  /// Shows the "." key (amounts). Omit for PIN entry.
  final VoidCallback? onDot;
  final VoidCallback? onClear;

  /// Shown in the bottom-left slot when there is no dot key (e.g. Iconsax.finger_scan_copy).
  final IconData? biometricIcon;
  final VoidCallback? onBiometric;

  @override
  Widget build(BuildContext context) {
    Widget row(List<Widget> keys) => Row(children: keys.map((k) => Expanded(child: k)).toList());
    _Key digit(String d) => _Key(label: d, semantic: d, onTap: () => onDigit(d));
    final bottomLeft = onDot != null
        ? _Key(label: '.', semantic: 'decimal point', onTap: onDot!)
        : biometricIcon != null && onBiometric != null
        ? _Key(icon: biometricIcon, semantic: 'Use biometrics', onTap: onBiometric!)
        : const SizedBox.shrink();
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        row([digit('1'), digit('2'), digit('3')]),
        row([digit('4'), digit('5'), digit('6')]),
        row([digit('7'), digit('8'), digit('9')]),
        row([bottomLeft, digit('0'), _Key(icon: Iconsax.arrow_left_3_copy, semantic: 'Delete', onTap: onDelete, onLongPress: onClear, mirror: true)]),
      ],
    );
  }
}

class _Key extends StatefulWidget {
  const _Key({this.label, this.icon, required this.semantic, required this.onTap, this.onLongPress, this.mirror = false});
  final String? label;
  final IconData? icon;
  final String semantic;
  final VoidCallback onTap;
  final VoidCallback? onLongPress;
  final bool mirror;

  @override
  State<_Key> createState() => _KeyState();
}

class _KeyState extends State<_Key> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final rtl = Directionality.of(context) == TextDirection.rtl;
    return Semantics(
      button: true,
      label: widget.semantic,
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTapDown: (_) => setState(() => _down = true),
        onTapCancel: () => setState(() => _down = false),
        onTapUp: (_) => setState(() => _down = false),
        onTap: () {
          HapticFeedback.lightImpact();
          widget.onTap();
        },
        onLongPress: widget.onLongPress == null
            ? null
            : () {
                HapticFeedback.mediumImpact();
                widget.onLongPress!();
              },
        child: SizedBox(
          height: 64,
          child: Center(
            child: AnimatedContainer(
              duration: motion.fast,
              curve: motion.standard,
              width: 64,
              height: 56,
              decoration: BoxDecoration(color: _down ? MizColors.gray100 : Colors.transparent, borderRadius: BorderRadius.circular(MizRadius.lg)),
              alignment: Alignment.center,
              transform: Matrix4.diagonal3Values(_down ? 0.92 : 1, _down ? 0.92 : 1, 1),
              transformAlignment: Alignment.center,
              child: widget.icon != null
                  ? Transform.flip(
                      flipX: widget.mirror && rtl,
                      child: Icon(widget.icon, size: 24, color: MizColors.gray900),
                    )
                  : Text(
                      widget.label!,
                      style: miz.text.h4.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                    ),
            ),
          ),
        ),
      ),
    );
  }
}

/// PIN progress dots: fill with a pop, shake + error color on a wrong PIN.
class MizPinDots extends StatelessWidget {
  const MizPinDots({super.key, required this.length, required this.filled, this.error = false, this.errorKey = 0});
  final int length;
  final int filled;
  final bool error;

  /// Increment to replay the error shake.
  final int errorKey;

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    return Semantics(
      label: '$filled of $length digits entered',
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: List.generate(length, (i) {
          final on = i < filled;
          return AnimatedContainer(
            duration: motion.fast,
            curve: motion.pop,
            margin: const EdgeInsets.symmetric(horizontal: MizSpacing.s2),
            width: on ? 16 : 14,
            height: on ? 16 : 14,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: error ? MizColors.error500 : (on ? MizColors.primary600 : Colors.transparent),
              border: Border.all(color: error ? MizColors.error500 : (on ? MizColors.primary600 : MizColors.gray300), width: 1.5),
            ),
          );
        }),
      ).animate(key: ValueKey(errorKey), autoPlay: error && errorKey > 0).shakeX(hz: 6, amount: 6, duration: motion.reduced ? Duration.zero : 380.ms),
    );
  }
}

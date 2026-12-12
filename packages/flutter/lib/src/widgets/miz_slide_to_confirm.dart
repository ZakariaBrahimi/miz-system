import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

/// "Slide To Confirm" control from the Approve Request sheet.
///
/// Drag the thumb past 85% to confirm; releasing earlier springs it back. On confirm the track
/// fills, the label becomes [doneLabel] and the thumb shows a spinner while [onConfirmed] runs.
/// Screen readers get a plain button (dragging is not required).
class MizSlideToConfirm extends StatefulWidget {
  const MizSlideToConfirm({super.key, required this.onConfirmed, this.label = 'Slide To Confirm', this.doneLabel = 'Confirmed', this.enabled = true});

  /// May be async; while it runs the control shows a spinner. If it throws, the control resets.
  final Future<void> Function() onConfirmed;
  final String label;
  final String doneLabel;
  final bool enabled;

  @override
  State<MizSlideToConfirm> createState() => _MizSlideToConfirmState();
}

class _MizSlideToConfirmState extends State<MizSlideToConfirm> with SingleTickerProviderStateMixin {
  static const _h = 50.0;
  late final AnimationController _back = AnimationController(vsync: this, duration: const Duration(milliseconds: 260));
  double _dx = 0;
  double _from = 0;
  bool _busy = false;
  bool _done = false;

  @override
  void initState() {
    super.initState();
    _back.addListener(() => setState(() => _dx = _from * (1 - Curves.easeOutBack.transform(_back.value)).clamp(0, 1)));
  }

  @override
  void dispose() {
    _back.dispose();
    super.dispose();
  }

  Future<void> _confirm(double max) async {
    if (_busy || _done) return;
    HapticFeedback.mediumImpact();
    setState(() {
      _dx = max;
      _busy = true;
    });
    try {
      await widget.onConfirmed();
      if (mounted) setState(() => _done = true);
    } catch (_) {
      if (mounted) _reset();
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  void _reset() {
    _from = _dx;
    _back.forward(from: 0);
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return LayoutBuilder(
      builder: (context, c) {
        final max = c.maxWidth - _h;
        final p = max <= 0 ? 0.0 : (_dx / max).clamp(0.0, 1.0);
        return Semantics(
          button: true,
          enabled: widget.enabled,
          label: _done ? widget.doneLabel : widget.label,
          onTap: widget.enabled ? () => _confirm(max) : null,
          excludeSemantics: true,
          child: Container(
            height: _h,
            decoration: BoxDecoration(
              color: widget.enabled ? MizColors.primary50 : MizColors.gray100,
              borderRadius: BorderRadius.circular(MizRadius.md),
              border: Border.all(color: widget.enabled ? MizColors.primary600 : MizColors.gray200),
            ),
            child: Stack(
              children: [
                // Fill that follows the thumb.
                PositionedDirectional(
                  start: 0,
                  top: 0,
                  bottom: 0,
                  width: _dx + _h,
                  child: Container(
                    decoration: BoxDecoration(color: MizColors.primary600, borderRadius: BorderRadius.circular(MizRadius.md - 1)),
                  ),
                ),
                Center(
                  child: AnimatedSwitcher(
                    duration: motion.base,
                    child: Text(
                      _done ? widget.doneLabel : widget.label,
                      key: ValueKey(_done),
                      style: miz.text.lg.copyWith(
                        fontWeight: FontWeight.w500,
                        color: Color.lerp(widget.enabled ? MizColors.primary600 : MizColors.gray400, MizColors.white, p > 0.5 ? 1 : 0),
                      ),
                    ),
                  ),
                ),
                PositionedDirectional(
                  start: _dx,
                  top: 0,
                  bottom: 0,
                  child: GestureDetector(
                    onHorizontalDragUpdate: !widget.enabled || _busy || _done
                        ? null
                        : (d) {
                            final rtl = Directionality.of(context) == TextDirection.rtl;
                            setState(() => _dx = (_dx + (rtl ? -d.delta.dx : d.delta.dx)).clamp(0, max));
                          },
                    onHorizontalDragEnd: !widget.enabled || _busy || _done ? null : (_) => (max > 0 && _dx / max > 0.85) ? _confirm(max) : _reset(),
                    child: Container(
                      width: _h,
                      height: _h,
                      decoration: BoxDecoration(
                        color: widget.enabled ? MizColors.primary600 : MizColors.gray300,
                        borderRadius: BorderRadius.circular(MizRadius.md - 1),
                      ),
                      child: Center(
                        child: _busy
                            ? const MizDotsSpinner(color: MizColors.white)
                            : _done
                            ? const Icon(Iconsax.tick_circle_copy, color: MizColors.white)
                            : Transform.flip(
                                flipX: Directionality.of(context) == TextDirection.rtl,
                                child: const Icon(Iconsax.arrow_right_3_copy, color: MizColors.white),
                              ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

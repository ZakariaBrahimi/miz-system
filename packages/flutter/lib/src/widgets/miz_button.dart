import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

enum MizButtonVariant { primary, secondary, destructive, success, link }

enum MizButtonSize { sm, md, lg }

/// Figma: Design System › Buttons (app 30:309) and the 330×50 "confirm" button (1610:25005).
///
/// Improvements: press scale + light haptic, hover darkens, loading keeps the width (Figma collapsed
/// it to 46px), [success] morphs the label into a drawn check, one disabled style.
class MizButton extends StatefulWidget {
  const MizButton({
    super.key,
    required this.label,
    this.onPressed,
    this.variant = MizButtonVariant.primary,
    this.size = MizButtonSize.md,
    this.leadingIcon,
    this.trailingIcon,
    this.loading = false,
    this.success = false,
    this.expand = false,
  });

  final String label;
  final VoidCallback? onPressed;
  final MizButtonVariant variant;
  final MizButtonSize size;
  final IconData? leadingIcon;
  final IconData? trailingIcon;
  final bool loading;
  final bool success;

  /// Stretch to the available width (the app's full-width CTAs).
  final bool expand;

  @override
  State<MizButton> createState() => _MizButtonState();
}

class _MizButtonState extends State<MizButton> {
  bool _pressed = false;
  bool _hovered = false;

  bool get _enabled => widget.onPressed != null && !widget.loading;

  ({Color bg, Color fg, Color? border}) _colors() {
    if (!_enabled && !widget.loading) {
      return (
        bg: widget.variant == MizButtonVariant.link ? Colors.transparent : MizSemanticColors.actionDisabledBg,
        fg: MizSemanticColors.actionDisabledText,
        border: null,
      );
    }
    return switch (widget.variant) {
      MizButtonVariant.primary => (
        bg: _pressed ? MizColors.primary800 : (_hovered ? MizColors.primary700 : MizColors.primary600),
        fg: MizColors.white,
        border: null,
      ),
      MizButtonVariant.secondary => (bg: _hovered || _pressed ? MizColors.gray50 : MizColors.white, fg: MizColors.black, border: MizColors.gray200),
      MizButtonVariant.destructive => (bg: _hovered || _pressed ? MizColors.error700 : MizColors.error500, fg: MizColors.white, border: null),
      MizButtonVariant.success => (bg: MizColors.success500, fg: MizColors.white, border: null),
      MizButtonVariant.link => (bg: Colors.transparent, fg: MizColors.primary600, border: null),
    };
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final c = _colors();
    final height = switch (widget.size) {
      MizButtonSize.sm => miz.controlHeightSm,
      MizButtonSize.md => miz.controlHeightMd,
      MizButtonSize.lg => miz.controlHeightLg,
    };
    final isLink = widget.variant == MizButtonVariant.link;
    final textStyle = (widget.size == MizButtonSize.sm ? miz.text.sm : miz.text.md).copyWith(
      color: c.fg,
      fontWeight: FontWeight.w500,
      decoration: isLink && _hovered ? TextDecoration.underline : null,
    );
    final showOverlay = widget.loading || widget.success;

    final label = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.leadingIcon != null) ...[Icon(widget.leadingIcon, size: 16, color: c.fg), const SizedBox(width: MizSpacing.s2)],
        Flexible(
          child: Text(widget.label, style: textStyle, overflow: TextOverflow.ellipsis),
        ),
        if (widget.trailingIcon != null) ...[
          const SizedBox(width: MizSpacing.s2),
          Icon(widget.trailingIcon, size: 16, color: c.fg, textDirection: Directionality.of(context)),
        ],
      ],
    );

    return Semantics(
      button: true,
      enabled: _enabled,
      label: widget.loading ? '${widget.label}, loading' : widget.label,
      child: MouseRegion(
        cursor: _enabled ? SystemMouseCursors.click : SystemMouseCursors.basic,
        onEnter: (_) => setState(() => _hovered = true),
        onExit: (_) => setState(() => _hovered = false),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapDown: _enabled ? (_) => setState(() => _pressed = true) : null,
          onTapCancel: () => setState(() => _pressed = false),
          onTapUp: _enabled ? (_) => setState(() => _pressed = false) : null,
          onTap: _enabled
              ? () {
                  HapticFeedback.lightImpact();
                  widget.onPressed!();
                }
              : null,
          child: AnimatedScale(
            scale: _pressed && !isLink ? 0.97 : 1,
            duration: motion.fast,
            curve: motion.standard,
            child: AnimatedContainer(
              duration: motion.fast,
              curve: motion.standard,
              height: isLink ? null : height,
              width: widget.expand ? double.infinity : null,
              padding: isLink ? EdgeInsets.zero : EdgeInsets.symmetric(horizontal: widget.size == MizButtonSize.lg ? MizSpacing.s4 : MizSpacing.s3),
              decoration: BoxDecoration(
                color: c.bg,
                borderRadius: BorderRadius.circular(widget.size == MizButtonSize.lg ? MizRadius.lg : MizRadius.md),
                border: c.border != null ? Border.all(color: c.border!) : null,
              ),
              child: Stack(
                alignment: Alignment.center,
                children: [
                  // Label stays laid out (invisible) so the width never jumps while loading.
                  Opacity(
                    opacity: showOverlay ? 0 : 1,
                    child: Center(widthFactor: 1, child: label),
                  ),
                  AnimatedSwitcher(
                    duration: motion.fast,
                    transitionBuilder: (child, a) => ScaleTransition(
                      scale: Tween(begin: 0.8, end: 1.0).animate(a),
                      child: FadeTransition(opacity: a, child: child),
                    ),
                    child: widget.loading
                        ? MizDotsSpinner(key: const ValueKey('loading'), color: c.fg)
                        : widget.success
                        ? MizDrawnCheck(key: const ValueKey('success'), color: c.fg, size: 20)
                        : const SizedBox.shrink(key: ValueKey('idle')),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

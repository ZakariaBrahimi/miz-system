import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Figma: Design System › Inputs (app 42:2914; label 14 medium, 44px field, radius 8, bg #FBFBFB).
///
/// Improvements: 48px touch height in the app, error shake + message slide, success state,
/// password reveal with animated eye, clear button, helper text, counter.
class MizTextField extends StatefulWidget {
  const MizTextField({
    super.key,
    this.label,
    this.hint,
    this.helperText,
    this.errorText,
    this.success = false,
    this.controller,
    this.initialValue,
    this.onChanged,
    this.leadingIcon,
    this.trailingIcon,
    this.obscure = false,
    this.clearable = false,
    this.maxLength,
    this.keyboardType,
    this.textInputAction,
    this.autofillHints,
    this.enabled = true,
    this.focusNode,
    this.inputFormatters,
  });

  final String? label;
  final String? hint;
  final String? helperText;
  final String? errorText;
  final bool success;
  final TextEditingController? controller;
  final String? initialValue;
  final ValueChanged<String>? onChanged;
  final IconData? leadingIcon;
  final IconData? trailingIcon;

  /// Password field: hides text and shows a reveal toggle.
  final bool obscure;
  final bool clearable;
  final int? maxLength;
  final TextInputType? keyboardType;
  final TextInputAction? textInputAction;
  final Iterable<String>? autofillHints;
  final bool enabled;
  final FocusNode? focusNode;

  /// e.g. digits only, or grouping a card number.
  final List<TextInputFormatter>? inputFormatters;

  @override
  State<MizTextField> createState() => _MizTextFieldState();
}

class _MizTextFieldState extends State<MizTextField> {
  late final TextEditingController _controller = widget.controller ?? TextEditingController(text: widget.initialValue);
  late final FocusNode _focus = widget.focusNode ?? FocusNode();
  bool _revealed = false;
  int _shakeKey = 0;

  @override
  void initState() {
    super.initState();
    _controller.addListener(_onText);
    _focus.addListener(_onFocus);
  }

  void _onText() => setState(() {});
  void _onFocus() => setState(() {});

  @override
  void didUpdateWidget(MizTextField old) {
    super.didUpdateWidget(old);
    if (widget.errorText != null && old.errorText == null) _shakeKey++;
  }

  @override
  void dispose() {
    _controller.removeListener(_onText);
    _focus.removeListener(_onFocus);
    if (widget.controller == null) _controller.dispose();
    if (widget.focusNode == null) _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final hasError = widget.errorText != null;
    final focused = _focus.hasFocus;
    final borderColor = !widget.enabled
        ? Colors.transparent
        : hasError
        ? MizColors.error500
        : widget.success
        ? MizColors.success500
        : focused
        ? MizColors.primary600
        : MizColors.gray200;
    final fill = !widget.enabled ? MizSemanticColors.actionDisabledBg : (hasError ? MizColors.error50 : MizColors.surfaceSubtle);
    final message = widget.errorText ?? widget.helperText;

    Widget? suffix;
    if (widget.obscure) {
      suffix = IconButton(
        tooltip: _revealed ? 'Hide password' : 'Show password',
        onPressed: () => setState(() => _revealed = !_revealed),
        icon: AnimatedSwitcher(
          duration: motion.fast,
          transitionBuilder: (c, a) => RotationTransition(
            turns: Tween(begin: -0.05, end: 0.0).animate(a),
            child: FadeTransition(opacity: a, child: c),
          ),
          child: Icon(_revealed ? Iconsax.eye_copy : Iconsax.eye_slash_copy, key: ValueKey(_revealed), size: 18),
        ),
      );
    } else if (widget.success && !hasError) {
      suffix = const Icon(Iconsax.tick_circle, size: 18, color: MizColors.success500).animate().scale(duration: motion.base, curve: motion.pop);
    } else if (widget.clearable && _controller.text.isNotEmpty && widget.enabled) {
      suffix = IconButton(
        tooltip: 'Clear',
        icon: const Icon(Iconsax.close_circle_copy, size: 18),
        onPressed: () {
          _controller.clear();
          widget.onChanged?.call('');
        },
      );
    } else if (widget.trailingIcon != null) {
      suffix = Icon(widget.trailingIcon, size: 18);
    }

    final field = AnimatedContainer(
      duration: motion.base,
      curve: motion.standard,
      constraints: BoxConstraints(minHeight: miz.inputHeight),
      padding: const EdgeInsetsDirectional.only(start: MizSpacing.s3, end: MizSpacing.s1),
      decoration: BoxDecoration(
        color: fill,
        borderRadius: BorderRadius.circular(MizRadius.md),
        border: Border.all(color: borderColor, width: focused || hasError ? 1.5 : 1),
        boxShadow: focused && widget.enabled
            ? [BoxShadow(color: (hasError ? MizColors.error500 : MizColors.primary400).withValues(alpha: 0.2), spreadRadius: 3)]
            : null,
      ),
      child: Row(
        children: [
          if (widget.leadingIcon != null) ...[Icon(widget.leadingIcon, size: 18, color: MizColors.gray500), const SizedBox(width: MizSpacing.s2)],
          Expanded(
            child: TextField(
              controller: _controller,
              focusNode: _focus,
              enabled: widget.enabled,
              obscureText: widget.obscure && !_revealed,
              keyboardType: widget.keyboardType,
              textInputAction: widget.textInputAction,
              autofillHints: widget.autofillHints,
              maxLength: widget.maxLength,
              inputFormatters: widget.inputFormatters,
              onChanged: widget.onChanged,
              style: miz.text.md.copyWith(color: widget.enabled ? MizColors.black : MizSemanticColors.textDisabled),
              decoration: InputDecoration(
                isCollapsed: true,
                filled: false,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                disabledBorder: InputBorder.none,
                errorBorder: InputBorder.none,
                counterText: '',
                hintText: widget.hint,
                hintStyle: miz.text.md.copyWith(color: MizSemanticColors.textPlaceholder),
              ),
            ),
          ),
          if (suffix != null)
            IconTheme(
              data: const IconThemeData(color: MizColors.gray500),
              child: suffix,
            )
          else
            const SizedBox(width: MizSpacing.s2),
        ],
      ),
    ).animate(key: ValueKey(_shakeKey), autoPlay: _shakeKey > 0).shakeX(hz: 6, amount: 4, duration: motion.reduced ? Duration.zero : 320.ms);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.label != null) ...[
          Text(
            widget.label!,
            style: miz.text.md.copyWith(fontWeight: FontWeight.w500, height: 18 / 14, color: widget.enabled ? MizColors.black : MizSemanticColors.textDisabled),
          ),
          const SizedBox(height: MizSpacing.s2),
        ],
        field,
        MizAnimatedSize(
          alignment: AlignmentDirectional.topStart,
          child: message == null && widget.maxLength == null
              ? const SizedBox(width: double.infinity)
              : Padding(
                  padding: const EdgeInsets.only(top: MizSpacing.s2),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      if (hasError)
                        const Padding(
                          padding: EdgeInsetsDirectional.only(end: MizSpacing.s2, top: 2),
                          child: Icon(Iconsax.info_circle_copy, size: 16, color: MizColors.error500),
                        ),
                      Expanded(
                        child: message == null
                            ? const SizedBox.shrink()
                            : Text(message, style: miz.text.sm.copyWith(color: hasError ? MizColors.error500 : MizSemanticColors.textMuted))
                                  .animate(key: ValueKey(message))
                                  .fadeIn(duration: motion.base)
                                  .slideY(begin: -0.3, end: 0, duration: motion.base, curve: motion.standard),
                      ),
                      if (widget.maxLength != null)
                        Text('${_controller.text.characters.length}/${widget.maxLength}', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                    ],
                  ),
                ),
        ),
      ],
    );
  }
}

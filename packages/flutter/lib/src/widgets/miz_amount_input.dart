import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_money.dart';

/// Big DZD amount field: formats while typing, quick-pick chips, min/max message, available balance.
/// Same behaviour as the web registry's `amount-input`.
class MizAmountInput extends StatefulWidget {
  const MizAmountInput({
    super.key,
    required this.value,
    required this.onChanged,
    this.min,
    this.max,
    this.presets = const [500, 1000, 2000],
    this.balance,
    this.label = 'Amount',
    this.errorText,
    this.autofocus = false,
    this.enabled = true,
  });

  final double? value;
  final ValueChanged<double?> onChanged;
  final double? min;
  final double? max;

  /// Quick-pick amounts. Pass an empty list to hide them.
  final List<double> presets;

  /// Shows "Available balance 13,000.00 DZD" under the presets.
  final double? balance;
  final String label;

  /// An error from outside (e.g. the server). The min/max message is built in.
  final String? errorText;
  final bool autofocus;
  final bool enabled;

  /// The built-in range message, or null when [value] is fine.
  static String? rangeError(double? value, {double? min, double? max}) {
    if (value == null) return null;
    if (min != null && value < min) return 'Minimum amount is ${formatDZD(min)}';
    if (max != null && value > max) return 'Maximum amount is ${formatDZD(max)}';
    return null;
  }

  @override
  State<MizAmountInput> createState() => _MizAmountInputState();
}

class _MizAmountInputState extends State<MizAmountInput> {
  late final TextEditingController _controller = TextEditingController(text: _text(widget.value));
  final _focus = FocusNode();

  static String _text(double? v) => v == null ? '' : formatAmountInput(v == v.roundToDouble() ? v.toInt().toString() : v.toString());

  @override
  void initState() {
    super.initState();
    _focus.addListener(() => setState(() {}));
  }

  @override
  void didUpdateWidget(MizAmountInput old) {
    super.didUpdateWidget(old);
    // A preset tap or a reset from outside: show the new value.
    if (widget.value != parseAmount(_controller.text)) _controller.text = _text(widget.value);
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
    final error = widget.errorText ?? MizAmountInput.rangeError(widget.value, min: widget.min, max: widget.max);
    final hasError = error != null;
    final focused = _focus.hasFocus;
    final border = hasError ? MizColors.error500 : (focused ? MizColors.primary600 : MizColors.gray200);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(widget.label, style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
        const SizedBox(height: MizSpacing.s2),
        AnimatedContainer(
          duration: motion.base,
          curve: motion.standard,
          padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4, vertical: MizSpacing.s3),
          decoration: BoxDecoration(
            color: hasError ? MizColors.error50 : MizColors.surfaceSubtle,
            borderRadius: BorderRadius.circular(MizRadius.lg),
            border: Border.all(color: border, width: focused || hasError ? 1.5 : 1),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.baseline,
            textBaseline: TextBaseline.alphabetic,
            children: [
              Expanded(
                child: TextField(
                  controller: _controller,
                  focusNode: _focus,
                  enabled: widget.enabled,
                  autofocus: widget.autofocus,
                  keyboardType: const TextInputType.numberWithOptions(decimal: true),
                  inputFormatters: const [MizAmountInputFormatter()],
                  style: miz.text.h2.copyWith(fontWeight: FontWeight.w600, color: MizColors.primary600, fontFeatures: const [FontFeature.tabularFigures()]),
                  decoration: InputDecoration(
                    isCollapsed: true,
                    filled: false,
                    border: InputBorder.none,
                    enabledBorder: InputBorder.none,
                    focusedBorder: InputBorder.none,
                    disabledBorder: InputBorder.none,
                    hintText: '0.00',
                    hintStyle: miz.text.h2.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray300),
                  ),
                  onChanged: (t) => widget.onChanged(parseAmount(t)),
                ),
              ),
              const SizedBox(width: MizSpacing.s2),
              Text(
                'DZD',
                style: miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizSemanticColors.textMuted),
              ),
            ],
          ),
        ),
        MizAnimatedSize(
          alignment: AlignmentDirectional.topStart,
          child: hasError
              ? Padding(
                  padding: const EdgeInsets.only(top: MizSpacing.s2),
                  child: Row(
                    children: [
                      const Icon(Iconsax.info_circle_copy, size: 16, color: MizColors.error500),
                      const SizedBox(width: MizSpacing.s2),
                      Expanded(
                        child: Text(error, style: miz.text.sm.copyWith(color: MizColors.error500)),
                      ),
                    ],
                  ).animate(key: ValueKey(error)).fadeIn(duration: motion.base),
                )
              : const SizedBox(width: double.infinity),
        ),
        if (widget.presets.isNotEmpty) ...[
          const SizedBox(height: MizSpacing.s3),
          Row(
            children: [
              for (var i = 0; i < widget.presets.length; i++) ...[
                if (i > 0) const SizedBox(width: MizSpacing.s2),
                Expanded(
                  child: _Preset(
                    amount: widget.presets[i],
                    selected: widget.value == widget.presets[i],
                    onTap: widget.enabled ? () => widget.onChanged(widget.presets[i]) : null,
                  ),
                ),
              ],
            ],
          ),
        ],
        if (widget.balance != null) ...[
          const SizedBox(height: MizSpacing.s3),
          Text.rich(
            TextSpan(
              text: 'Available balance ',
              children: [
                TextSpan(
                  text: formatDZD(widget.balance!),
                  style: const TextStyle(fontWeight: FontWeight.w600, color: MizColors.primary600),
                ),
              ],
            ),
            style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
          ),
        ],
      ],
    );
  }
}

class _Preset extends StatelessWidget {
  const _Preset({required this.amount, required this.selected, this.onTap});
  final double amount;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final motion = MizMotion.of(context);
    final label = formatDZD(amount, currency: false).replaceAll('.00', '');
    return Semantics(
      button: true,
      selected: selected,
      label: '$label DZD',
      child: GestureDetector(
        onTap: onTap,
        child: AnimatedContainer(
          duration: motion.fast,
          height: 40,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: selected ? MizColors.primary50 : MizColors.white,
            borderRadius: BorderRadius.circular(MizRadius.md),
            border: Border.all(color: selected ? MizColors.primary600 : MizColors.gray200),
          ),
          child: Text(
            label,
            style: context.miz.text.md.copyWith(fontWeight: FontWeight.w500, color: selected ? MizColors.primary600 : MizColors.gray900),
          ),
        ),
      ),
    );
  }
}

import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_feedback.dart';

const _fieldBorderColor = MizColors.gray200;

InputDecoration _decoration(BuildContext context, {String? hint, String? error, Widget? prefix, Widget? suffix}) {
  OutlineInputBorder b(Color c, [double w = 1]) => OutlineInputBorder(
    borderRadius: BorderRadius.circular(MizRadius.md),
    borderSide: BorderSide(color: c, width: w),
  );
  return InputDecoration(
    hintText: hint,
    errorText: error,
    filled: true,
    fillColor: error != null ? MizColors.error50 : MizColors.surfaceSubtle,
    prefixIcon: prefix,
    suffixIcon: suffix,
    border: b(_fieldBorderColor),
    enabledBorder: b(_fieldBorderColor),
    focusedBorder: b(MizColors.primary600, 1.5),
    errorBorder: b(MizColors.error500),
    focusedErrorBorder: b(MizColors.error500, 1.5),
  );
}

/// Field label with an optional info button (Figma bill forms: "N° Facture ⓘ").
class MizFieldLabel extends StatelessWidget {
  const MizFieldLabel(this.label, {super.key, this.onInfo, this.infoTooltip, this.required = false});
  final String label;
  final VoidCallback? onInfo;
  final String? infoTooltip;
  final bool required;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Padding(
      padding: const EdgeInsets.only(bottom: MizSpacing.s2),
      child: Row(
        children: [
          Text.rich(
            TextSpan(
              text: label,
              children: [
                if (required)
                  const TextSpan(
                    text: ' *',
                    style: TextStyle(color: MizColors.error500),
                  ),
              ],
            ),
            style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
          ),
          if (onInfo != null || infoTooltip != null) ...[
            const SizedBox(width: 6),
            Tooltip(
              message: infoTooltip ?? '',
              triggerMode: onInfo == null ? TooltipTriggerMode.tap : TooltipTriggerMode.manual,
              child: InkResponse(
                onTap: onInfo,
                radius: 14,
                child: const Icon(Iconsax.info_circle, size: 16, color: MizColors.gray800, semanticLabel: 'More info'),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// Phone number field with the country flag and dial code (Figma "Phone Number Input Container").
/// Formats the number in pairs (05 55 55 55 55) and shakes on error.
class MizPhoneField extends StatefulWidget {
  const MizPhoneField({
    super.key,
    this.controller,
    this.label,
    this.hint = '05 55 55 55 55',
    this.dialCode = '+213',
    this.flag,
    this.errorText,
    this.onChanged,
    this.trailing,
    this.showDialCode = true,
  });
  final TextEditingController? controller;
  final String? label;
  final String hint;
  final String dialCode;

  /// Defaults to the Algerian flag.
  final Widget? flag;
  final String? errorText;
  final ValueChanged<String>? onChanged;

  /// e.g. a contacts button (Send Money shows a scan icon above the field).
  final Widget? trailing;
  final bool showDialCode;

  @override
  State<MizPhoneField> createState() => _MizPhoneFieldState();
}

class _MizPhoneFieldState extends State<MizPhoneField> {
  int _shake = 0;

  @override
  void didUpdateWidget(MizPhoneField old) {
    super.didUpdateWidget(old);
    if (widget.errorText != null && widget.errorText != old.errorText) _shake++;
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final field = TextField(
      controller: widget.controller,
      keyboardType: TextInputType.phone,
      autofillHints: const [AutofillHints.telephoneNumberNational],
      onChanged: widget.onChanged,
      inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(10), _PairFormatter()],
      style: miz.text.md.copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
      decoration: _decoration(
        context,
        hint: widget.hint,
        error: widget.errorText,
        suffix: widget.trailing,
        prefix: Padding(
          padding: const EdgeInsetsDirectional.only(start: MizSpacing.s3, end: MizSpacing.s2),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              widget.flag ?? const MizFlag.algeria(),
              if (widget.showDialCode) ...[const SizedBox(width: MizSpacing.s2), Text(widget.dialCode, style: miz.text.md.copyWith(color: MizColors.gray800))],
              const SizedBox(width: MizSpacing.s2),
              Container(width: 1, height: 20, color: MizColors.gray200),
            ],
          ),
        ),
      ),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (widget.label != null) MizFieldLabel(widget.label!),
        MizMotion.of(context).reduced || _shake == 0 ? field : field.animate(key: ValueKey(_shake)).shakeX(hz: 6, amount: 4, duration: 360.ms),
      ],
    );
  }
}

class _PairFormatter extends TextInputFormatter {
  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final d = newValue.text.replaceAll(' ', '');
    final b = StringBuffer();
    for (var i = 0; i < d.length; i++) {
      if (i == 2 || (i > 2 && (i - 2) % 2 == 0)) b.write(' ');
      b.write(d[i]);
    }
    final s = b.toString();
    return TextEditingValue(
      text: s,
      selection: TextSelection.collapsed(offset: s.length),
    );
  }
}

/// Small rectangular flag. Only Algeria is drawn; pass any widget to [MizPhoneField.flag] for others.
class MizFlag extends StatelessWidget {
  const MizFlag.algeria({super.key, this.width = 20});
  final double width;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Algeria',
      child: ClipRRect(
        borderRadius: BorderRadius.circular(2),
        child: SizedBox(
          width: width,
          height: width * 0.7,
          child: CustomPaint(painter: _AlgeriaFlag()),
        ),
      ),
    );
  }
}

class _AlgeriaFlag extends CustomPainter {
  @override
  void paint(Canvas canvas, Size s) {
    canvas.drawRect(Rect.fromLTWH(0, 0, s.width / 2, s.height), Paint()..color = const Color(0xFF006633));
    canvas.drawRect(Rect.fromLTWH(s.width / 2, 0, s.width / 2, s.height), Paint()..color = MizColors.white);
    final red = Paint()..color = const Color(0xFFD21034);
    final c = Offset(s.width / 2, s.height / 2);
    final r = s.height * 0.32;
    final path = Path.combine(
      PathOperation.difference,
      Path()..addOval(Rect.fromCircle(center: c, radius: r)),
      Path()..addOval(Rect.fromCircle(center: c.translate(r * 0.3, 0), radius: r * 0.82)),
    );
    canvas.drawPath(path, red);
    canvas.drawCircle(c.translate(r * 0.55, 0), r * 0.28, red);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// One password rule.
@immutable
class MizPasswordRule {
  const MizPasswordRule(this.label, this.test);
  final String label;
  final bool Function(String password) test;

  /// The four rules from the Figma sign-up screen.
  static final defaults = <MizPasswordRule>[
    MizPasswordRule('Must be at least 8 characters long', (p) => p.length >= 8),
    MizPasswordRule('Contains at least 1 uppercase letter.', (p) => RegExp('[A-Z]').hasMatch(p)),
    MizPasswordRule('Has at least 2 numeric characters.', (p) => RegExp(r'\d').allMatches(p).length >= 2),
    MizPasswordRule('Has at least 1 special character.', (p) => RegExp(r'[^A-Za-z0-9]').hasMatch(p)),
  ];
}

/// Live password checklist: each bullet turns into a green check when its rule passes
/// (Figma: Components › password validation rules).
class MizPasswordRules extends StatelessWidget {
  MizPasswordRules({super.key, required this.password, List<MizPasswordRule>? rules}) : rules = rules ?? MizPasswordRule.defaults;
  final String password;
  final List<MizPasswordRule> rules;

  /// True when every rule passes.
  static bool allPass(String password, [List<MizPasswordRule>? rules]) => (rules ?? MizPasswordRule.defaults).every((r) => r.test(password));

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (final r in rules)
          Builder(
            builder: (context) {
              final ok = r.test(password);
              return Semantics(
                label: '${r.label} ${ok ? 'met' : 'not met'}',
                excludeSemantics: true,
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 2),
                  child: Row(
                    children: [
                      SizedBox(
                        width: 16,
                        child: AnimatedSwitcher(
                          duration: motion.base,
                          transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
                          child: ok
                              ? const Icon(Icons.check_rounded, key: ValueKey(1), size: 14, color: MizColors.success500)
                              : Container(
                                  key: const ValueKey(0),
                                  width: 4,
                                  height: 4,
                                  decoration: const BoxDecoration(color: MizColors.gray500, shape: BoxShape.circle),
                                ),
                        ),
                      ),
                      const SizedBox(width: MizSpacing.s1),
                      Expanded(
                        child: AnimatedDefaultTextStyle(
                          duration: motion.base,
                          style: miz.text.sm.copyWith(color: ok ? MizColors.success700 : MizSemanticColors.textMuted),
                          child: Text(r.label),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
      ],
    );
  }
}

/// Read-only field that opens a date picker (Figma: Components › input date, filter From / To).
class MizDateField extends StatelessWidget {
  const MizDateField({super.key, this.value, required this.onChanged, this.hint = 'Select date', this.label, this.firstDate, this.lastDate, this.format});
  final DateTime? value;
  final ValueChanged<DateTime?> onChanged;
  final String hint;
  final String? label;
  final DateTime? firstDate;
  final DateTime? lastDate;

  /// Defaults to dd/MM/yyyy.
  final String Function(DateTime)? format;

  static String ddmmyyyy(DateTime d) => '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final text = value == null ? null : (format ?? ddmmyyyy)(value!);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (label != null) MizFieldLabel(label!),
        Semantics(
          button: true,
          label: '${label ?? hint}${text != null ? ', $text' : ''}',
          excludeSemantics: true,
          child: InkWell(
            borderRadius: BorderRadius.circular(MizRadius.md),
            onTap: () async {
              final now = DateTime.now();
              final picked = await showDatePicker(
                context: context,
                initialDate: value ?? now,
                firstDate: firstDate ?? DateTime(now.year - 10),
                lastDate: lastDate ?? DateTime(now.year + 1, 12, 31),
              );
              if (picked != null) onChanged(picked);
            },
            child: Container(
              height: 40,
              padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3),
              decoration: BoxDecoration(
                color: MizColors.white,
                borderRadius: BorderRadius.circular(MizRadius.md),
                border: Border.all(color: _fieldBorderColor),
              ),
              child: Row(
                children: [
                  const Icon(Iconsax.calendar_1_copy, size: 18, color: MizColors.gray500),
                  const SizedBox(width: MizSpacing.s2),
                  Expanded(
                    child: Text(text ?? hint, style: miz.text.md.copyWith(color: text == null ? MizSemanticColors.textPlaceholder : MizColors.gray900)),
                  ),
                  if (value != null)
                    InkResponse(
                      radius: 14,
                      onTap: () => onChanged(null),
                      child: const Icon(Icons.close, size: 16, color: MizColors.gray500, semanticLabel: 'Clear date'),
                    ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}

/// An option for [MizSelectField] and [MizChoiceGroup].
@immutable
class MizOption<T> {
  const MizOption(this.value, this.label, {this.icon, this.description});
  final T value;
  final String label;
  final IconData? icon;
  final String? description;
}

/// Dropdown that opens a searchable-feeling bottom sheet list (Figma: input dropdown —
/// wilaya, nationality, bank…). Bottom sheets are easier to hit on a phone than menus.
class MizSelectField<T> extends StatelessWidget {
  const MizSelectField({super.key, required this.options, required this.onChanged, this.value, this.label, this.hint = 'Select', this.errorText});
  final List<MizOption<T>> options;
  final T? value;
  final ValueChanged<T> onChanged;
  final String? label;
  final String hint;
  final String? errorText;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final selected = options.where((o) => o.value == value).firstOrNull;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (label != null) MizFieldLabel(label!),
        InkWell(
          borderRadius: BorderRadius.circular(MizRadius.md),
          onTap: () async {
            final v = await showMizBottomSheet<T>(
              context,
              builder: (c) => ConstrainedBox(
                constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(c).height * 0.6),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (label != null)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Text(label!, style: c.miz.text.h5),
                      ),
                    Flexible(
                      child: ListView(
                        shrinkWrap: true,
                        children: [
                          for (final o in options)
                            ListTile(
                              leading: o.icon == null ? null : Icon(o.icon, color: MizColors.primary600),
                              title: Text(o.label),
                              subtitle: o.description == null ? null : Text(o.description!),
                              trailing: o.value == value ? const Icon(Icons.check_rounded, color: MizColors.primary600) : null,
                              onTap: () => Navigator.pop(c, o.value),
                            ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            );
            if (v != null) onChanged(v);
          },
          child: InputDecorator(
            isEmpty: selected == null,
            decoration: _decoration(context, hint: hint, error: errorText, suffix: const Icon(Iconsax.arrow_down_1_copy, size: 18)),
            child: selected == null ? null : Text(selected.label, style: miz.text.md.copyWith(color: MizColors.gray900)),
          ),
        ),
      ],
    );
  }
}

/// Big selectable cards in a row or column (KYC: ID card / Passport; Male / Female;
/// recipient type: Phone number / Mizaniya ID / Email).
class MizChoiceGroup<T> extends StatelessWidget {
  const MizChoiceGroup({super.key, required this.options, required this.value, required this.onChanged, this.direction = Axis.horizontal});
  final List<MizOption<T>> options;
  final T? value;
  final ValueChanged<T> onChanged;
  final Axis direction;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final cards = [
      for (final o in options)
        Builder(
          builder: (context) {
            final on = o.value == value;
            final card = Semantics(
              selected: on,
              inMutuallyExclusiveGroup: true,
              button: true,
              child: GestureDetector(
                onTap: () {
                  HapticFeedback.selectionClick();
                  onChanged(o.value);
                },
                child: AnimatedContainer(
                  duration: motion.base,
                  curve: motion.standard,
                  padding: const EdgeInsets.all(MizSpacing.s3),
                  decoration: BoxDecoration(
                    color: on ? MizColors.primary50 : MizColors.white,
                    borderRadius: BorderRadius.circular(MizRadius.lg),
                    border: Border.all(color: on ? MizColors.primary600 : MizColors.gray200, width: on ? 1.5 : 1),
                  ),
                  child: Row(
                    children: [
                      if (o.icon != null) ...[Icon(o.icon, color: on ? MizColors.primary600 : MizColors.gray500), const SizedBox(width: MizSpacing.s2)],
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              o.label,
                              style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: on ? MizColors.primary600 : MizColors.gray900),
                            ),
                            if (o.description != null) Text(o.description!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                          ],
                        ),
                      ),
                      AnimatedContainer(
                        duration: motion.base,
                        width: 18,
                        height: 18,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(color: on ? MizColors.primary600 : MizColors.gray300, width: on ? 5 : 1.5),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
            return direction == Axis.horizontal ? Expanded(child: card) : card;
          },
        ),
    ];
    return direction == Axis.horizontal
        ? Row(
            children: [
              for (var i = 0; i < cards.length; i++) ...[if (i > 0) const SizedBox(width: MizSpacing.s2), cards[i]],
            ],
          )
        : Column(
            children: [
              for (var i = 0; i < cards.length; i++) ...[if (i > 0) const SizedBox(height: MizSpacing.s2), cards[i]],
            ],
          );
  }
}

/// Terms checkbox with inline links (Figma sign-up: "By clicking start, you agree to our privacy
/// policies and our terms and conditions").
class MizConsentCheckbox extends StatelessWidget {
  const MizConsentCheckbox({
    super.key,
    required this.value,
    required this.onChanged,
    this.prefix = 'By clicking start, you agree to our ',
    this.links = const [],
  });
  final bool value;
  final ValueChanged<bool> onChanged;
  final String prefix;

  /// (label, onTap) pairs joined with " and ".
  final List<(String, VoidCallback)> links;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final spans = <InlineSpan>[TextSpan(text: prefix)];
    for (var i = 0; i < links.length; i++) {
      if (i > 0) spans.add(const TextSpan(text: ' and '));
      spans.add(
        TextSpan(
          text: links[i].$1,
          style: const TextStyle(color: MizColors.primary600, fontWeight: FontWeight.w500),
          recognizer: TapGestureRecognizer()..onTap = links[i].$2,
        ),
      );
    }
    return MergeSemantics(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 24,
            height: 24,
            child: Checkbox(
              value: value,
              onChanged: (v) => onChanged(v ?? false),
              activeColor: MizColors.primary600,
              side: const BorderSide(color: MizColors.gray300),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4)),
            ),
          ),
          const SizedBox(width: MizSpacing.s2),
          Expanded(
            child: GestureDetector(
              onTap: () => onChanged(!value),
              child: Text.rich(
                TextSpan(children: spans),
                style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Value with a copy button (Profile ID, My Code, RIP). Copies, shows a check for 1.5s and a toast.
class MizCopyField extends StatefulWidget {
  const MizCopyField({super.key, required this.value, this.label, this.display, this.compact = false, this.copiedMessage = 'Copied'});
  final String value;
  final String? label;

  /// Text shown instead of [value] (e.g. masked).
  final String? display;

  /// Inline "ID: 127432321 ⧉" style instead of a boxed field.
  final bool compact;
  final String copiedMessage;

  @override
  State<MizCopyField> createState() => _MizCopyFieldState();
}

class _MizCopyFieldState extends State<MizCopyField> {
  bool _copied = false;

  Future<void> _copy() async {
    await Clipboard.setData(ClipboardData(text: widget.value));
    HapticFeedback.lightImpact();
    if (!mounted) return;
    setState(() => _copied = true);
    MizToast.show(context, title: widget.copiedMessage, tone: MizToastTone.success, duration: const Duration(seconds: 2));
    await Future<void>.delayed(const Duration(milliseconds: 1500));
    if (mounted) setState(() => _copied = false);
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final icon = AnimatedSwitcher(
      duration: motion.base,
      transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
      child: Icon(
        _copied ? Icons.check_rounded : Iconsax.copy_copy,
        key: ValueKey(_copied),
        size: widget.compact ? 14 : 18,
        color: _copied ? MizColors.success500 : MizColors.gray500,
      ),
    );
    final text = widget.display ?? widget.value;
    if (widget.compact) {
      return Semantics(
        button: true,
        label: 'Copy ${widget.label ?? ''} $text',
        excludeSemantics: true,
        child: InkWell(
          onTap: _copy,
          borderRadius: BorderRadius.circular(MizRadius.sm),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 2),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Text('${widget.label != null ? '${widget.label}: ' : ''}$text', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                const SizedBox(width: 4),
                icon,
              ],
            ),
          ),
        ),
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (widget.label != null) MizFieldLabel(widget.label!),
        Container(
          height: 48,
          padding: const EdgeInsetsDirectional.only(start: MizSpacing.s3),
          decoration: BoxDecoration(
            color: MizColors.surfaceSubtle,
            borderRadius: BorderRadius.circular(MizRadius.md),
            border: Border.all(color: _fieldBorderColor),
          ),
          child: Row(
            children: [
              Expanded(
                child: SelectableText(text, maxLines: 1, style: miz.text.md.copyWith(color: MizColors.gray900)),
              ),
              IconButton(tooltip: 'Copy', onPressed: _copy, icon: icon),
            ],
          ),
        ),
      ],
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import '../widgets/miz_button.dart';
import '../widgets/miz_feedback.dart';
import '../widgets/miz_status_badge.dart';
import '../widgets/miz_text_field.dart';
import 'miz_flow_types.dart';

/// What the add-card form sends to your server.
@immutable
class MizAddCardValues {
  const MizAddCardValues({required this.bank, required this.number, required this.owner, required this.expiry, required this.save});
  final String bank;

  /// 16 digits, no spaces.
  final String number;
  final String owner;

  /// "MM/YY".
  final String expiry;
  final bool save;
}

/// Add a payment card: bank, card number (grouped by 4), name, expiry MM/YY, save switch (on).
/// Errors show after the first submit. Full screen with an app bar.
class MizAddCardForm extends StatefulWidget {
  const MizAddCardForm({super.key, required this.banks, required this.onSubmit, this.onBack, this.errorText, this.submitting = false, this.now});

  final List<MizBank> banks;
  final ValueChanged<MizAddCardValues> onSubmit;
  final VoidCallback? onBack;

  /// An error from your server, shown above the button.
  final String? errorText;
  final bool submitting;

  /// For tests: the date used to check expiry. Defaults to today.
  final DateTime? now;

  /// Display-only guess: Edahabia cards start with 6280.
  static String? guessBrand(String digits) => digits.length < 4 ? null : (digits.startsWith('6280') ? 'Edahabia' : 'CIB');

  static String? expiryError(String expiry, DateTime now) {
    final m = RegExp(r'^(\d{2})/(\d{2})$').firstMatch(expiry);
    if (m == null) return 'Use MM/YY';
    final month = int.parse(m[1]!);
    if (month < 1 || month > 12) return 'Month must be 01–12';
    final year = 2000 + int.parse(m[2]!);
    if (year < now.year || (year == now.year && month < now.month)) return 'This card has expired';
    return null;
  }

  @override
  State<MizAddCardForm> createState() => _MizAddCardFormState();
}

class _MizAddCardFormState extends State<MizAddCardForm> {
  MizBank? _bank;
  String _number = '';
  String _owner = '';
  String _expiry = '';
  bool _save = true;
  bool _touched = false;

  Map<String, String?> get _errors => {
    'bank': _bank == null ? 'Choose your bank' : null,
    'number': _number.length == 16 ? null : 'Enter the 16 digits on the front of your card',
    'owner': _owner.trim().isEmpty ? 'Enter the name on the card' : null,
    'expiry': MizAddCardForm.expiryError(_expiry, widget.now ?? DateTime.now()),
  };

  String? _show(String key) => _touched ? _errors[key] : null;

  void _submit() {
    setState(() => _touched = true);
    if (_errors.values.any((e) => e != null)) return;
    widget.onSubmit(MizAddCardValues(bank: _bank!.value, number: _number, owner: _owner.trim(), expiry: _expiry, save: _save));
  }

  Future<void> _pickBank() async {
    final picked = await showMizBottomSheet<MizBank>(
      context,
      builder: (ctx) => Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Choose your bank', style: ctx.miz.text.h5.copyWith(fontWeight: ctx.miz.strongWeight)),
          const SizedBox(height: MizSpacing.s2),
          for (final b in widget.banks)
            ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(b.label),
              trailing: b.value == _bank?.value ? const Icon(Iconsax.tick_circle, color: MizColors.primary600) : null,
              onTap: () => Navigator.of(ctx).pop(b),
            ),
        ],
      ),
    );
    if (picked != null) setState(() => _bank = picked);
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final brand = MizAddCardForm.guessBrand(_number);
    final bankError = _show('bank');

    Widget label(String text, [Widget? trailing]) => Padding(
      padding: const EdgeInsets.only(bottom: MizSpacing.s2),
      child: Row(
        children: [
          Expanded(
            child: Text(text, style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
          ),
          ?trailing,
        ],
      ),
    );

    return Scaffold(
      appBar: mizBlockAppBar('Add a payment source', onBack: widget.onBack),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.all(MizSpacing.s4),
                children: [
                  Text(
                    'Enter your card details to top up your balance. You can save the card for next time.',
                    style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
                  ),
                  const SizedBox(height: MizSpacing.s5),
                  label('Bank'),
                  Semantics(
                    button: true,
                    label: 'Bank, ${_bank?.label ?? 'not chosen'}',
                    child: InkWell(
                      onTap: _pickBank,
                      borderRadius: BorderRadius.circular(MizRadius.md),
                      child: Container(
                        height: miz.inputHeight,
                        padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3),
                        decoration: BoxDecoration(
                          color: bankError != null ? MizColors.error50 : MizColors.surfaceSubtle,
                          borderRadius: BorderRadius.circular(MizRadius.md),
                          border: Border.all(color: bankError != null ? MizColors.error500 : MizColors.gray200),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Text(
                                _bank?.label ?? 'e.g. Algérie Poste',
                                style: miz.text.md.copyWith(color: _bank == null ? MizSemanticColors.textPlaceholder : MizColors.black),
                              ),
                            ),
                            const Icon(Iconsax.arrow_down_1_copy, size: 18, color: MizColors.gray500),
                          ],
                        ),
                      ),
                    ),
                  ),
                  if (bankError != null)
                    Padding(
                      padding: const EdgeInsets.only(top: MizSpacing.s2),
                      child: Text(bankError, style: miz.text.sm.copyWith(color: MizColors.error500)),
                    ),
                  const SizedBox(height: MizSpacing.s5),
                  label('Card number', brand != null ? MizStatusBadge(label: brand, tone: MizBadgeTone.neutral, dot: false) : null),
                  MizTextField(
                    hint: '0000 0000 0000 0000',
                    keyboardType: TextInputType.number,
                    autofillHints: const [AutofillHints.creditCardNumber],
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(16), const _CardNumberFormatter()],
                    errorText: _show('number'),
                    onChanged: (v) => setState(() => _number = v.replaceAll(' ', '')),
                  ),
                  const SizedBox(height: MizSpacing.s5),
                  MizTextField(
                    label: 'Name on card',
                    hint: 'As printed on the card',
                    autofillHints: const [AutofillHints.creditCardName],
                    errorText: _show('owner'),
                    onChanged: (v) => setState(() => _owner = v),
                  ),
                  const SizedBox(height: MizSpacing.s5),
                  MizTextField(
                    label: 'Expiry date',
                    hint: 'MM/YY',
                    keyboardType: TextInputType.number,
                    autofillHints: const [AutofillHints.creditCardExpirationDate],
                    inputFormatters: [FilteringTextInputFormatter.digitsOnly, LengthLimitingTextInputFormatter(4), const _ExpiryFormatter()],
                    errorText: _show('expiry'),
                    onChanged: (v) => setState(() => _expiry = v),
                  ),
                  const SizedBox(height: MizSpacing.s5),
                  Container(
                    padding: const EdgeInsets.only(left: MizSpacing.s3, right: MizSpacing.s1),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(MizRadius.md),
                      border: Border.all(color: MizColors.gray200),
                    ),
                    child: SwitchListTile.adaptive(
                      contentPadding: EdgeInsets.zero,
                      title: Text('Save this card for faster top-ups', style: miz.text.md),
                      value: _save,
                      onChanged: (v) => setState(() => _save = v),
                    ),
                  ),
                  if (widget.errorText != null) ...[
                    const SizedBox(height: MizSpacing.s4),
                    Semantics(
                      liveRegion: true,
                      child: Container(
                        padding: const EdgeInsets.all(MizSpacing.s3),
                        decoration: BoxDecoration(color: MizColors.error50, borderRadius: BorderRadius.circular(MizRadius.md)),
                        child: Text(widget.errorText!, style: miz.text.md.copyWith(color: MizColors.error500)),
                      ),
                    ),
                  ],
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(MizSpacing.s4, MizSpacing.s2, MizSpacing.s4, MizSpacing.s4),
              child: Column(
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Iconsax.lock_1_copy, size: 14, color: MizColors.gray500),
                      const SizedBox(width: 6),
                      Flexible(
                        child: Text('Card details are sent securely to SATIM', style: miz.text.xs.copyWith(color: MizSemanticColors.textMuted)),
                      ),
                    ],
                  ),
                  const SizedBox(height: MizSpacing.s3),
                  MizButton(label: 'Save card and continue', size: MizButtonSize.lg, expand: true, loading: widget.submitting, onPressed: _submit),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CardNumberFormatter extends TextInputFormatter {
  const _CardNumberFormatter();

  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final digits = newValue.text.replaceAll(' ', '');
    final text = digits.replaceAllMapped(RegExp(r'(\d{4})(?=\d)'), (m) => '${m[1]} ');
    return TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }
}

class _ExpiryFormatter extends TextInputFormatter {
  const _ExpiryFormatter();

  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final d = newValue.text.replaceAll('/', '');
    final text = d.length > 2 ? '${d.substring(0, 2)}/${d.substring(2)}' : d;
    return TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }
}

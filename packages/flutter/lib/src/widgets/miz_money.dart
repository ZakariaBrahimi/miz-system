import 'package:flutter/services.dart';

/// One way to show money everywhere: `formatDZD(7560)` → `7,560.00 DZD`.
/// Same rules as the web registry's `formatDZD`.
String formatDZD(num amount, {bool currency = true}) {
  final parts = amount.abs().toStringAsFixed(2).split('.');
  final grouped = _group(parts[0]);
  return '${amount < 0 ? '-' : ''}$grouped.${parts[1]}${currency ? ' DZD' : ''}';
}

/// Formats what the user is typing in an amount field: groups thousands, keeps one dot and at most
/// 2 decimals. `formatAmountInput('1234567.891')` → `1,234,567.89`.
String formatAmountInput(String raw) {
  final clean = raw.replaceAll(RegExp(r'[^0-9.]'), '');
  final dot = clean.indexOf('.');
  var whole = dot == -1 ? clean : clean.substring(0, dot);
  final decimals = dot == -1 ? null : clean.substring(dot + 1).replaceAll('.', '');
  whole = whole.replaceFirst(RegExp(r'^0+(?=\d)'), '');
  if (whole.isEmpty && decimals != null) whole = '0';
  final grouped = _group(whole);
  if (decimals == null) return grouped;
  return '$grouped.${decimals.length > 2 ? decimals.substring(0, 2) : decimals}';
}

/// `parseAmount('1,234.50')` → `1234.5`. Empty or invalid text → `null`.
double? parseAmount(String text) {
  final clean = text.replaceAll(',', '').trim();
  if (clean.isEmpty) return null;
  return double.tryParse(clean);
}

String _group(String digits) => digits.replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');

/// Text input formatter for amount fields (uses [formatAmountInput]).
class MizAmountInputFormatter extends TextInputFormatter {
  const MizAmountInputFormatter();

  @override
  TextEditingValue formatEditUpdate(TextEditingValue oldValue, TextEditingValue newValue) {
    final text = formatAmountInput(newValue.text);
    return TextEditingValue(
      text: text,
      selection: TextSelection.collapsed(offset: text.length),
    );
  }
}

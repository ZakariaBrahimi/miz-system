import 'package:flutter/material.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_activity.dart';
import 'miz_avatar.dart';
import 'miz_button.dart';
import 'miz_feedback.dart';
import 'miz_form_fields.dart';
import 'miz_slide_to_confirm.dart';

/// Sheet chrome from the Figma: drag handle, close button, centred title.
class MizSheetHeader extends StatelessWidget {
  const MizSheetHeader({super.key, required this.title, this.onClose});
  final String title;
  final VoidCallback? onClose;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 48,
      child: Stack(
        alignment: Alignment.center,
        children: [
          Text(title, style: context.miz.text.h5.copyWith(color: MizColors.gray900)),
          PositionedDirectional(
            end: -8,
            child: IconButton(
              tooltip: 'Close',
              onPressed: onClose ?? () => Navigator.maybePop(context),
              icon: const Icon(Icons.close, color: MizColors.gray800),
            ),
          ),
        ],
      ),
    );
  }
}

/// Label/value rows in a soft card (request purpose, date, fee…).
class MizDetailRows extends StatelessWidget {
  const MizDetailRows({super.key, required this.rows});
  final List<(String, String)> rows;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Container(
      decoration: BoxDecoration(
        color: MizColors.gray50,
        borderRadius: BorderRadius.circular(MizRadius.md),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Column(
        children: [
          for (var i = 0; i < rows.length; i++) ...[
            if (i > 0) const Divider(height: 1, color: MizColors.gray100),
            MergeSemantics(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s2, vertical: MizSpacing.s3),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(rows[i].$1, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                    ),
                    Text(
                      rows[i].$2,
                      style: miz.text.sm.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

/// A money request to approve.
@immutable
class MizMoneyRequest {
  const MizMoneyRequest({required this.name, required this.amount, this.userId, this.image, this.purpose, this.dateTime, this.fee});
  final String name;
  final double amount;
  final String? userId;
  final ImageProvider? image;
  final String? purpose;
  final String? dateTime;
  final double? fee;
}

/// "Approve Request" sheet: requester, amount chip, available balance, details and
/// [MizSlideToConfirm]. Resolves `true` once [onConfirm] completes.
///
/// Improvement over the Figma: if the balance does not cover amount + fee, the slider is
/// disabled and an error explains why.
Future<bool?> showMizApproveRequestSheet(
  BuildContext context, {
  required MizMoneyRequest request,
  required double balance,
  required Future<void> Function() onConfirm,
  String currency = 'DZD',
}) {
  return showMizBottomSheet<bool>(
    context,
    builder: (c) {
      final miz = c.miz;
      final total = request.amount + (request.fee ?? 0);
      final enough = balance >= total;
      return Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const MizSheetHeader(title: 'Approve Request'),
          const SizedBox(height: MizSpacing.s3),
          Row(
            children: [
              MizAvatar(name: request.name, image: request.image, size: 44),
              const SizedBox(width: MizSpacing.s3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      request.name,
                      style: miz.text.md.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
                    ),
                    if (request.userId != null) Text('ID : ${request.userId}', style: miz.text.md.copyWith(color: MizSemanticColors.textMuted)),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: MizSpacing.s2),
                decoration: BoxDecoration(color: MizColors.primary50, borderRadius: BorderRadius.circular(MizRadius.md)),
                child: Text(
                  mizFormatAmount(request.amount, currency: currency),
                  style: miz.text.xl.copyWith(fontWeight: FontWeight.w600, color: MizColors.primary500),
                ),
              ),
            ],
          ),
          const SizedBox(height: MizSpacing.s4),
          Container(
            padding: const EdgeInsets.symmetric(vertical: MizSpacing.s3),
            decoration: BoxDecoration(color: enough ? MizColors.gray50 : MizColors.error50, borderRadius: BorderRadius.circular(MizRadius.md)),
            child: Text.rich(
              TextSpan(
                text: 'Available Balance  ',
                children: [
                  TextSpan(
                    text: mizFormatAmount(balance, currency: ' $currency'),
                    style: TextStyle(fontWeight: FontWeight.w600, color: enough ? MizColors.primary500 : MizColors.error500),
                  ),
                ],
              ),
              textAlign: TextAlign.center,
              style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted),
            ),
          ),
          const SizedBox(height: MizSpacing.s3),
          MizDetailRows(
            rows: [
              if (request.purpose != null) ('Request Purpose', request.purpose!),
              if (request.dateTime != null) ('Date & Time', request.dateTime!),
              if (request.fee != null) ('Fee', mizFormatAmount(request.fee!, currency: ' $currency')),
            ],
          ),
          if (!enough) ...[
            const SizedBox(height: MizSpacing.s2),
            Text('Your balance does not cover this request and its fee.', style: miz.text.sm.copyWith(color: MizColors.error500)),
          ],
          const SizedBox(height: MizSpacing.s4),
          MizSlideToConfirm(
            enabled: enough,
            onConfirmed: () async {
              await onConfirm();
              await Future<void>.delayed(const Duration(milliseconds: 500));
              if (c.mounted) Navigator.pop(c, true);
            },
          ),
        ],
      );
    },
  );
}

/// Fingerprint confirmation card (Figma "Fingerprint Confirmation"). The print pulses while
/// waiting; call [onUsePin] to fall back to the PIN pad.
class MizBiometricPrompt extends StatelessWidget {
  const MizBiometricPrompt({
    super.key,
    this.title = 'Fingerprint Confirmation',
    this.message = 'Place your finger on the sensor to verify your identity and sign in securely.',
    this.onUsePin,
    this.usePinLabel = 'Use PIN instead',
    this.error,
  });
  final String title;
  final String message;
  final VoidCallback? onUsePin;
  final String usePinLabel;

  /// e.g. "Not recognised, try again" — tints the print red and shakes it.
  final String? error;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final reduced = MizMotion.of(context).reduced;
    Widget print = Icon(Iconsax.finger_scan_copy, size: 56, color: error != null ? MizColors.error500 : MizColors.primary500);
    if (!reduced) {
      print = error != null
          ? print.animate(key: ValueKey(error)).shakeX(hz: 6, amount: 5, duration: 400.ms)
          : print.animate(onPlay: (c) => c.repeat(reverse: true)).scaleXY(begin: 1, end: 1.08, duration: 900.ms, curve: Curves.easeInOut);
    }
    return Container(
      padding: const EdgeInsets.all(MizSpacing.s5),
      decoration: BoxDecoration(color: MizColors.white, borderRadius: BorderRadius.circular(MizRadius.xl)),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            title,
            textAlign: TextAlign.center,
            style: miz.text.h5.copyWith(color: MizColors.gray900),
          ),
          const SizedBox(height: MizSpacing.s2),
          Text(
            message,
            textAlign: TextAlign.center,
            style: miz.text.md.copyWith(color: MizSemanticColors.textMuted),
          ),
          const SizedBox(height: MizSpacing.s5),
          Semantics(label: 'Fingerprint sensor', child: print),
          if (error != null) ...[const SizedBox(height: MizSpacing.s2), Text(error!, style: miz.text.sm.copyWith(color: MizColors.error500))],
          const SizedBox(height: MizSpacing.s4),
          if (onUsePin != null) MizButton(label: usePinLabel, variant: MizButtonVariant.link, onPressed: onUsePin),
        ],
      ),
    );
  }
}

/// Shows [MizBiometricPrompt] as a dialog. Resolves `'pin'` when the user picks the PIN.
Future<String?> showMizBiometricPrompt(BuildContext context) {
  return showDialog<String>(
    context: context,
    builder: (c) => Dialog(
      backgroundColor: Colors.transparent,
      insetPadding: const EdgeInsets.symmetric(horizontal: MizSpacing.s4),
      child: MizBiometricPrompt(onUsePin: () => Navigator.pop(c, 'pin')),
    ),
  );
}

/// Filter sheet for activity lists: date range with From / To, "Clear all" and "Show Results".
/// Resolves the chosen range (`null` fields = open-ended), or `null` if dismissed.
Future<({DateTime? from, DateTime? to})?> showMizFilterSheet(
  BuildContext context, {
  DateTime? from,
  DateTime? to,
  String title = 'Filter',
  List<Widget> extra = const [],
}) {
  return showMizBottomSheet<({DateTime? from, DateTime? to})>(
    context,
    builder: (c) => _FilterBody(from: from, to: to, title: title, extra: extra),
  );
}

class _FilterBody extends StatefulWidget {
  const _FilterBody({this.from, this.to, required this.title, required this.extra});
  final DateTime? from;
  final DateTime? to;
  final String title;
  final List<Widget> extra;

  @override
  State<_FilterBody> createState() => _FilterBodyState();
}

class _FilterBodyState extends State<_FilterBody> {
  late DateTime? _from = widget.from;
  late DateTime? _to = widget.to;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final invalid = _from != null && _to != null && _to!.isBefore(_from!);
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        MizSheetHeader(title: widget.title),
        const SizedBox(height: MizSpacing.s3),
        Row(
          children: [
            const Icon(Iconsax.calendar_1_copy, size: 18, color: MizColors.primary600),
            const SizedBox(width: MizSpacing.s2),
            Text(
              'Date Range',
              style: miz.text.lg.copyWith(fontWeight: FontWeight.w500, color: MizColors.primary600),
            ),
          ],
        ),
        const SizedBox(height: MizSpacing.s3),
        Row(
          children: [
            Expanded(
              child: MizDateField(value: _from, hint: 'From', onChanged: (d) => setState(() => _from = d)),
            ),
            const Padding(
              padding: EdgeInsets.symmetric(horizontal: 6),
              child: Text('–', style: TextStyle(color: MizColors.gray400)),
            ),
            Expanded(
              child: MizDateField(value: _to, hint: 'To', onChanged: (d) => setState(() => _to = d)),
            ),
          ],
        ),
        if (invalid) ...[const SizedBox(height: MizSpacing.s2), Text('"To" must be after "From".', style: miz.text.sm.copyWith(color: MizColors.error500))],
        ...widget.extra,
        const SizedBox(height: MizSpacing.s6),
        Row(
          children: [
            MizButton(
              label: 'Clear all',
              variant: MizButtonVariant.secondary,
              size: MizButtonSize.lg,
              onPressed: () => setState(() {
                _from = null;
                _to = null;
              }),
            ),
            const SizedBox(width: MizSpacing.s3),
            Expanded(
              child: MizButton(
                label: 'Show Results',
                size: MizButtonSize.lg,
                expand: true,
                onPressed: invalid ? null : () => Navigator.pop(context, (from: _from, to: _to)),
              ),
            ),
          ],
        ),
      ],
    );
  }
}

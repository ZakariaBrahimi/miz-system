import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';
import 'package:widgetbook/widgetbook.dart';

import 'mobile_components.dart';

void main() => runApp(const MizWidgetbook());

/// Widgetbook for the consumer-app widgets. Run: `flutter run -d chrome` in this folder.
class MizWidgetbook extends StatelessWidget {
  const MizWidgetbook({super.key});

  @override
  Widget build(BuildContext context) {
    return Widgetbook.material(
      addons: [
        MaterialThemeAddon(
          themes: [
            WidgetbookTheme(name: 'App (Satoshi)', data: MizTheme.app()),
            WidgetbookTheme(name: 'Partner (Poppins)', data: MizTheme.partner()),
          ],
        ),
        ViewportAddon([Viewports.none, IosViewports.iPhone13, AndroidViewports.samsungGalaxyS20]),
        TextScaleAddon(min: 1.0, max: 2.0),
        InspectorAddon(),
      ],
      directories: [
        WidgetbookFolder(
          name: 'Payment blocks',
          children: [
            WidgetbookComponent(
              name: 'Top up by card (full flow)',
              useCases: [
                WidgetbookUseCase(name: 'With saved cards', builder: (_) => const _TopupFlowDemo()),
                WidgetbookUseCase(name: 'No saved card', builder: (_) => const _TopupFlowDemo(withCards: false)),
              ],
            ),
            WidgetbookComponent(
              name: 'Top up · amount',
              useCases: [
                WidgetbookUseCase(
                  name: 'Default',
                  builder: (_) =>
                      MizTopupAmount(balance: 13000, card: _demoCards.first, onChangeCard: () {}, onAddCard: () {}, onSubmit: (_) {}, onBack: () {}),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Add card form',
              useCases: [
                WidgetbookUseCase(
                  name: 'Default',
                  builder: (_) => MizAddCardForm(banks: _demoBanks, onSubmit: (_) {}, onBack: () {}),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Change card sheet',
              useCases: [
                WidgetbookUseCase(
                  name: 'Open',
                  builder: (context) => _pad(
                    Builder(
                      builder: (context) => MizButton(
                        label: 'Choose a card',
                        onPressed: () => showMizChangeCardSheet(context, cards: _demoCards, selectedId: 'c1'),
                      ),
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Send money · review + PIN',
              useCases: [
                WidgetbookUseCase(
                  name: 'PIN 1234 works',
                  builder: (_) => MizSendMoneyReview(
                    recipient: const MizRecipient(name: 'Amina Benali', phone: '+213 •• •• •• 12'),
                    amount: 15000,
                    purpose: 'Family support',
                    balance: 20500,
                    onEdit: () {},
                    onBack: () {},
                    onSend: (pin) async {
                      await Future<void>.delayed(const Duration(milliseconds: 600));
                      if (pin != '1234') throw const MizFlowException('Wrong PIN. 2 attempts left.');
                    },
                  ),
                ),
              ],
            ),
          ],
        ),
        WidgetbookFolder(
          name: 'Payment components',
          children: [
            WidgetbookComponent(
              name: 'Amount input',
              useCases: [WidgetbookUseCase(name: 'Default', builder: (_) => _pad(const _AmountDemo()))],
            ),
            WidgetbookComponent(
              name: 'Money summary',
              useCases: [
                WidgetbookUseCase(
                  name: 'Free fee',
                  builder: (_) =>
                      _pad(const MizMoneySummary(rows: [MizMoneyRow('Amount', 7500), MizMoneyRow('Fee', 0, isFee: true)], total: MizMoneyRow('Total', 7500))),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Card row',
              useCases: [
                WidgetbookUseCase(
                  name: 'Variants',
                  builder: (_) => _pad(
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        MizCardRow(
                          brand: MizCardBrand.edahabia,
                          last4: '2378',
                          bank: 'Algérie Poste',
                          trailing: MizButton(label: 'Change', variant: MizButtonVariant.link, onPressed: () {}),
                        ),
                        const SizedBox(height: 8),
                        MizCardRow(
                          brand: MizCardBrand.cib,
                          last4: '4410',
                          bank: 'BNA',
                          badge: const MizStatusBadge(label: 'Default', tone: MizBadgeTone.brand, dot: false),
                          selected: true,
                          onTap: () {},
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'PIN pad',
              useCases: [WidgetbookUseCase(name: 'PIN 1234 works', builder: (_) => _pad(const _PinPadDemo()))],
            ),
            WidgetbookComponent(
              name: 'CVV input',
              useCases: [
                WidgetbookUseCase(
                  name: 'Default',
                  builder: (_) => _pad(const MizCvvInput(last4: '2378', autofocus: false)),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Status sheet',
              useCases: [
                WidgetbookUseCase(
                  name: 'Failure',
                  builder: (_) => _pad(
                    Builder(
                      builder: (context) => MizButton(
                        label: 'Show failure',
                        onPressed: () => showMizStatusSheet(
                          context,
                          status: MizStatus.error,
                          title: "Top-up didn't go through",
                          description: 'Not enough funds on this card. No money was taken from your card.',
                          primaryLabel: 'Try again',
                          secondaryLabel: 'Use another card',
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Processing steps',
              useCases: [
                WidgetbookUseCase(
                  name: 'Default',
                  builder: (_) => _pad(
                    const MizProcessingSteps(
                      title: 'Adding 1,000.00 DZD to your balance',
                      description: 'Waiting for confirmation from your bank. Please keep the app open.',
                      steps: [
                        MizProcessingStep('Card verified (CVV)', MizStepStatus.done),
                        MizProcessingStep('SMS code confirmed', MizStepStatus.done),
                        MizProcessingStep('Confirming with SATIM…', MizStepStatus.active),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Transaction receipt',
              useCases: [
                WidgetbookUseCase(
                  name: 'Success',
                  builder: (_) => SingleChildScrollView(
                    padding: const EdgeInsets.all(16),
                    child: MizTransactionReceipt(
                      status: MizReceiptStatus.success,
                      title: 'Balance topped up',
                      subtitle: const Text('1,000.00 DZD added from Edahabia •••• 2378'),
                      rows: const [
                        MizReceiptRow('Date & time', '12 Dec 2026, 08:06'),
                        MizReceiptRow('Operation ID', 'TU-9234878792734927', copyValue: 'TU-9234878792734927'),
                      ],
                      amount: 1000,
                      actions: [MizButton(label: 'Done', size: MizButtonSize.lg, expand: true, onPressed: () {})],
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
        WidgetbookFolder(
          name: 'Screens',
          children: [
            WidgetbookComponent(
              name: 'Home',
              useCases: [
                WidgetbookUseCase(name: 'Home (KYC level 0)', builder: (_) => const _HomePreview()),
                WidgetbookUseCase(
                  name: 'Home (Arabic, RTL)',
                  builder: (_) => const Directionality(textDirection: TextDirection.rtl, child: _HomePreview()),
                ),
              ],
            ),
            ...appScreens,
          ],
        ),
        WidgetbookFolder(name: 'App components', children: appComponents),
        WidgetbookFolder(
          name: 'Components',
          children: [
            WidgetbookComponent(
              name: 'Button',
              useCases: [
                WidgetbookUseCase(
                  name: 'Variants',
                  builder: (context) => _pad(
                    Wrap(
                      spacing: 12,
                      runSpacing: 12,
                      children: [
                        for (final v in MizButtonVariant.values) MizButton(label: v.name, variant: v, onPressed: () {}),
                        const MizButton(label: 'Disabled'),
                      ],
                    ),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Playground',
                  builder: (context) => _pad(
                    MizButton(
                      label: context.knobs.string(label: 'Label', initialValue: 'Confirm transfer'),
                      variant: context.knobs.object.dropdown(label: 'Variant', options: MizButtonVariant.values, labelBuilder: (v) => v.name),
                      size: context.knobs.object.dropdown(
                        label: 'Size',
                        options: MizButtonSize.values,
                        initialOption: MizButtonSize.lg,
                        labelBuilder: (v) => v.name,
                      ),
                      loading: context.knobs.boolean(label: 'Loading'),
                      success: context.knobs.boolean(label: 'Success'),
                      expand: context.knobs.boolean(label: 'Full width', initialValue: true),
                      trailingIcon: Iconsax.arrow_right_3_copy,
                      onPressed: () {},
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Text field',
              useCases: [
                WidgetbookUseCase(
                  name: 'States',
                  builder: (_) => _pad(
                    const Column(
                      children: [
                        MizTextField(label: 'Full name', hint: 'e.g. Amina Benali'),
                        SizedBox(height: 16),
                        MizTextField(label: 'Phone', hint: '05 00 00 00 00', leadingIcon: Iconsax.call_copy, keyboardType: TextInputType.phone),
                        SizedBox(height: 16),
                        MizTextField(label: 'Email', initialValue: 'amina@', errorText: 'Enter a valid email address'),
                        SizedBox(height: 16),
                        MizTextField(label: 'Mizaniya ID', initialValue: 'amina.dz', success: true),
                        SizedBox(height: 16),
                        MizTextField(label: 'Password', obscure: true, initialValue: 'secret123'),
                        SizedBox(height: 16),
                        MizTextField(label: 'Disabled', hint: 'Not editable', enabled: false),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'OTP',
              useCases: [
                WidgetbookUseCase(name: 'Entry', builder: (_) => _pad(const _OtpDemo())),
                WidgetbookUseCase(
                  name: 'Error',
                  builder: (_) => _pad(const MizOtpField(status: MizOtpStatus.error, errorText: 'Incorrect code. Please try again', autofocus: false)),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'PIN & keypad',
              useCases: [WidgetbookUseCase(name: 'PIN', builder: (_) => const _PinDemo())],
            ),
            WidgetbookComponent(
              name: 'Status badge',
              useCases: [
                WidgetbookUseCase(
                  name: 'Tones',
                  builder: (_) => _pad(
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [for (final t in MizBadgeTone.values) MizStatusBadge(label: t.name, tone: t)],
                    ),
                  ),
                ),
              ],
            ),
            WidgetbookComponent(
              name: 'Feedback',
              useCases: [
                WidgetbookUseCase(
                  name: 'Result marks',
                  builder: (_) => _pad(
                    const Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [MizResultMark(haptics: false), SizedBox(width: 24), MizResultMark(success: false, haptics: false)],
                    ),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Skeleton',
                  builder: (_) => _pad(
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        MizSkeleton(height: 40, circle: true),
                        SizedBox(height: 12),
                        MizSkeleton(width: 220),
                        SizedBox(height: 8),
                        MizSkeleton(width: 160),
                      ],
                    ),
                  ),
                ),
                WidgetbookUseCase(
                  name: 'Spinner',
                  builder: (_) => const Center(child: MizDotsSpinner()),
                ),
              ],
            ),
          ],
        ),
      ],
    );
  }
}

Widget _pad(Widget child) => Center(
  child: Padding(
    padding: const EdgeInsets.all(24),
    child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 393), child: child),
  ),
);

class _OtpDemo extends StatefulWidget {
  const _OtpDemo();
  @override
  State<_OtpDemo> createState() => _OtpDemoState();
}

class _OtpDemoState extends State<_OtpDemo> {
  MizOtpStatus status = MizOtpStatus.idle;
  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      MizOtpField(
        status: status,
        errorText: 'Incorrect code. Please try again',
        onChanged: (_) => setState(() => status = MizOtpStatus.idle),
        onCompleted: (v) => setState(() => status = v == '123456' ? MizOtpStatus.success : MizOtpStatus.error),
      ),
      const SizedBox(height: 12),
      const Text('Tip: 123456 succeeds, anything else shakes.'),
      const SizedBox(height: 12),
      MizResendCode(onResend: () {}, seconds: 30),
    ],
  );
}

class _PinDemo extends StatefulWidget {
  const _PinDemo();
  @override
  State<_PinDemo> createState() => _PinDemoState();
}

class _PinDemoState extends State<_PinDemo> {
  String pin = '';
  int errors = 0;
  bool error = false;

  void _digit(String d) {
    if (pin.length >= 4) return;
    setState(() {
      error = false;
      pin += d;
    });
    if (pin.length == 4 && pin != '1234') {
      setState(() {
        error = true;
        errors++;
      });
      Future.delayed(const Duration(milliseconds: 500), () => mounted ? setState(() => pin = '') : null);
    }
  }

  @override
  Widget build(BuildContext context) => _pad(
    Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Text('Enter your PIN', style: context.miz.text.h5),
        const SizedBox(height: 24),
        MizPinDots(length: 4, filled: pin.length, error: error, errorKey: errors),
        const SizedBox(height: 32),
        MizKeypad(
          onDigit: _digit,
          onDelete: () => setState(() => pin = pin.isEmpty ? '' : pin.substring(0, pin.length - 1)),
          onClear: () => setState(() => pin = ''),
          biometricIcon: Iconsax.finger_scan_copy,
          onBiometric: () {},
        ),
      ],
    ),
  );
}

class _HomePreview extends StatefulWidget {
  const _HomePreview();
  @override
  State<_HomePreview> createState() => _HomePreviewState();
}

class _HomePreviewState extends State<_HomePreview> {
  int tab = 0;
  double balance = 7425;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: AppBar(
        backgroundColor: MizColors.gray50,
        title: Text('Mizaniya Pay', style: miz.text.h5.copyWith(color: MizColors.primary600)),
        actions: [
          IconButton(
            onPressed: () => setState(() => balance += 1250),
            icon: const MizAnimatedIcon(icon: Iconsax.notification_copy, trigger: 0, animation: MizIconAnimation.shake),
            tooltip: 'Notifications',
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.fromLTRB(8, 8, 8, 12),
            decoration: BoxDecoration(color: MizColors.white, borderRadius: BorderRadius.circular(MizRadius.xl), boxShadow: MizShadows.sm),
            child: Column(
              children: [
                MizBalanceCard(balance: balance, spent: 1460, earned: 2460),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.send_2_copy, label: 'Send', locked: true, onLockedTap: () => _kyc(context)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.add_circle_copy, label: 'Top up', onTap: () => setState(() => balance += 500)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.money_change_copy, label: 'Request', locked: true, onLockedTap: () => _kyc(context)),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const MizDateHeader('Today'),
          const MizTransactionTile(
            icon: Iconsax.arrow_down_copy,
            title: 'Received from Yacine',
            subtitle: '10:24 · Transfer',
            amount: 2500,
            incoming: true,
            index: 0,
            trailing: MizStatusBadge(label: 'Completed', tone: MizBadgeTone.success),
          ),
          const MizTransactionTile(icon: Iconsax.mobile_copy, title: 'Mobilis top-up', subtitle: '09:02 · Mobile', amount: 500, index: 1),
          const MizDateHeader('Yesterday'),
          const MizTransactionTile(
            icon: Iconsax.shop_copy,
            title: 'Yalidine delivery',
            subtitle: '18:40 · Marketplace',
            amount: 650,
            index: 2,
            trailing: MizStatusBadge(label: 'Pending', tone: MizBadgeTone.pending),
          ),
        ],
      ),
      bottomNavigationBar: MizBottomNav(
        currentIndex: tab,
        onTap: (i) => setState(() => tab = i),
        items: const [
          MizNavItem(icon: Iconsax.home_2_copy, activeIcon: Iconsax.home_2, label: 'Home'),
          MizNavItem(icon: Iconsax.shop_copy, activeIcon: Iconsax.shop, label: 'Marketplace'),
          MizNavItem(icon: Iconsax.scan_barcode_copy, activeIcon: Iconsax.scan_barcode, label: 'QR Code'),
          MizNavItem(icon: Iconsax.note_copy, activeIcon: Iconsax.note, label: 'Activities'),
          MizNavItem(icon: Iconsax.category_copy, activeIcon: Iconsax.category, label: 'More'),
        ],
      ),
    );
  }

  void _kyc(BuildContext context) => showMizBottomSheet<void>(
    context,
    builder: (c) => Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text('Verify your identity', style: c.miz.text.h5),
        const SizedBox(height: 8),
        Text(
          'Sending money needs KYC level 1. It takes about 3 minutes: your ID card and a selfie.',
          style: c.miz.text.md.copyWith(color: MizSemanticColors.textMuted),
        ),
        const SizedBox(height: 24),
        MizButton(label: 'Start verification', size: MizButtonSize.lg, expand: true, onPressed: () => Navigator.pop(c)),
      ],
    ),
  );
}

const _demoCards = [
  MizSavedCard(id: 'c1', brand: MizCardBrand.edahabia, last4: '2378', bank: 'Algérie Poste', isDefault: true),
  MizSavedCard(id: 'c2', brand: MizCardBrand.cib, last4: '4410', bank: 'BNA'),
];
const _demoBanks = [MizBank('ap', 'Algérie Poste (Edahabia)'), MizBank('bna', 'BNA'), MizBank('cpa', 'CPA')];

/// Fake backend: SMS code 000000 = wrong code, 111111 = card declined, anything else = success.
class _TopupFlowDemo extends StatelessWidget {
  const _TopupFlowDemo({this.withCards = true});
  final bool withCards;

  @override
  Widget build(BuildContext context) {
    Future<void> wait(int ms) => Future<void>.delayed(Duration(milliseconds: ms));
    return MizTopupFlow(
      balance: 13000,
      cards: withCards ? _demoCards : const [],
      banks: _demoBanks,
      onPay: ({required amount, required cardId, required cvv}) async {
        await wait(500);
        return '+213 •• •• •• 47';
      },
      onVerify: (code) async {
        await wait(1200);
        return switch (code) {
          '000000' => const MizTopupWrongCode(),
          '111111' => const MizTopupFailed('Not enough funds on this card. No money was taken from your card.'),
          _ => const MizTopupSuccess(newBalance: 14000, operationId: 'TU-9234878792734927', date: '12 Dec 2026, 08:06'),
        };
      },
      onAddCard: (v) async {
        await wait(500);
        return MizSavedCard(id: 'new', brand: v.number.startsWith('6280') ? MizCardBrand.edahabia : MizCardBrand.cib, last4: v.number.substring(12));
      },
      onDone: () => MizToast.show(context, title: 'Done', tone: MizToastTone.success),
    );
  }
}

class _AmountDemo extends StatefulWidget {
  const _AmountDemo();
  @override
  State<_AmountDemo> createState() => _AmountDemoState();
}

class _AmountDemoState extends State<_AmountDemo> {
  double? _value;
  @override
  Widget build(BuildContext context) => MizAmountInput(value: _value, onChanged: (v) => setState(() => _value = v), min: 500, max: 100000, balance: 13000);
}

class _PinPadDemo extends StatefulWidget {
  const _PinPadDemo();
  @override
  State<_PinPadDemo> createState() => _PinPadDemoState();
}

class _PinPadDemoState extends State<_PinPadDemo> {
  String? _error;
  int _tries = 0;
  @override
  Widget build(BuildContext context) => MizPinPad(
    errorText: _error,
    onBiometric: () {},
    onCompleted: (pin) {
      if (pin == '1234') {
        MizToast.show(context, title: 'PIN accepted', tone: MizToastTone.success);
      } else {
        setState(() => _error = 'Wrong PIN. ${2 - (_tries++ % 3)} attempts left.');
      }
    },
  );
}

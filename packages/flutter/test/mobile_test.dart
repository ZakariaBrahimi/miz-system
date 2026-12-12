import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';

Widget host(Widget child, {bool reduceMotion = true, TextDirection dir = TextDirection.ltr}) => MaterialApp(
  theme: MizTheme.app(),
  builder: (context, app) => MediaQuery(
    data: MediaQuery.of(context).copyWith(disableAnimations: reduceMotion),
    child: Directionality(textDirection: dir, child: app!),
  ),
  home: Scaffold(
    body: SingleChildScrollView(padding: const EdgeInsets.all(16), child: child),
  ),
);

Widget barHost(PreferredSizeWidget bar) => MaterialApp(
  theme: MizTheme.app(),
  builder: (context, app) => MediaQuery(data: MediaQuery.of(context).copyWith(disableAnimations: true), child: app!),
  home: Scaffold(appBar: bar),
);

void main() {
  group('formatting', () {
    test('mizFormatAmount groups thousands and keeps 2 decimals', () {
      expect(mizFormatAmount(10020), '10,020.00DZD');
      expect(mizFormatAmount(200, sign: '+'), '+200.00DZD');
      expect(mizFormatAmount(-1234567.5, currency: ' DZD'), '1,234,567.50 DZD');
    });
    test('initials', () {
      expect(MizAvatar.initialsOf('Yacine Haired'), 'YH');
      expect(MizAvatar.initialsOf('sara'), 'S');
      expect(MizAvatar.initialsOf('  '), '?');
    });
    test('password rules', () {
      expect(MizPasswordRules.allPass('Mizan12!'), isTrue);
      expect(MizPasswordRules.allPass('mizan12!'), isFalse);
      expect(MizPasswordRules.allPass('Mizan1!x'), isFalse);
      expect(MizPasswordRules.allPass('Mz12!'), isFalse);
    });
  });

  group('app bars', () {
    testWidgets('brand bar shows logo and unread bell', (t) async {
      await t.pumpWidget(barHost(MizBrandAppBar(notificationCount: 2, onNotifications: () {})));
      expect(find.bySemanticsLabel('Mizaniya Pay'), findsOneWidget);
      expect(find.byTooltip('Notifications, 2 unread'), findsOneWidget);
    });
    testWidgets('step bar announces progress and back works', (t) async {
      var back = 0;
      await t.pumpWidget(barHost(MizStepAppBar(step: 2, total: 3, onBack: () => back++)));
      expect(find.text('Step 2/3'), findsOneWidget);
      await t.tap(find.byTooltip('Back'));
      expect(back, 1);
    });
  });

  group('tabs', () {
    testWidgets('segmented tabs switch and show the count', (t) async {
      var i = 0;
      await t.pumpWidget(
        host(
          StatefulBuilder(
            builder: (c, set) =>
                MizSegmentedTabs(tabs: const [MizTab('Transactions'), MizTab('Requests', count: 3)], index: i, onChanged: (v) => set(() => i = v)),
          ),
        ),
      );
      expect(find.text('3'), findsOneWidget);
      await t.tap(find.text('Requests'));
      await t.pumpAndSettle();
      expect(i, 1);
    });
    testWidgets('filter chips select', (t) async {
      var i = 0;
      await t.pumpWidget(host(MizFilterChips(chips: const [MizTab('Read'), MizTab('Unread')], index: i, onChanged: (v) => i = v)));
      await t.tap(find.text('Unread'));
      expect(i, 1);
    });
  });

  group('search bar', () {
    testWidgets('filter turns into cancel while searching, cancel clears', (t) async {
      var filter = 0;
      String? last;
      await t.pumpWidget(host(MizSearchBar(onFilter: () => filter++, onChanged: (v) => last = v)));
      await t.tap(find.text('Filter'));
      expect(filter, 1);
      await t.enterText(find.byType(TextField), 'yacine');
      await t.pumpAndSettle();
      expect(find.text('Filter'), findsNothing);
      await t.tap(find.byTooltip('Cancel search'));
      await t.pumpAndSettle();
      expect(last, '');
      expect(find.text('Filter'), findsOneWidget);
    });
  });

  group('activity', () {
    testWidgets('tile shows signed amounts and status', (t) async {
      await t.pumpWidget(
        host(
          const Column(
            children: [
              MizActivityTile(title: 'Yacine', type: 'Send', amount: 200, time: '11:00:00'),
              MizActivityTile(title: 'BNA', type: 'Top-Up', amount: 200, time: '11:00:00', incoming: true, status: MizActivityStatus.success),
            ],
          ),
        ),
      );
      expect(find.text('- 200.00DZD'), findsOneWidget);
      expect(find.text('+200.00DZD'), findsOneWidget);
      expect(find.text('Success'), findsOneWidget);
    });
    testWidgets('request card: received has approve/reject, sent has cancel', (t) async {
      var approved = 0, rejected = 0, cancelled = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              MizRequestCard(name: 'Yacine Haired', userId: '1', amount: 10020, time: '11:00', onApprove: () => approved++, onReject: () => rejected++),
              MizRequestCard(name: 'Bessie', amount: 5, time: '11:00', direction: MizRequestDirection.sent, onCancel: () => cancelled++),
            ],
          ),
        ),
      );
      await t.tap(find.text('Approve'));
      await t.tap(find.text('Reject'));
      await t.tap(find.text('Cancel Request'));
      expect((approved, rejected, cancelled), (1, 1, 1));
      expect(find.text('ID : 1'), findsOneWidget);
    });
    testWidgets('busy request card disables actions', (t) async {
      var approved = 0;
      await t.pumpWidget(host(MizRequestCard(name: 'A B', amount: 1, time: 'x', busy: true, onApprove: () => approved++, onReject: () {})));
      await t.tap(find.byType(OutlinedButton).last, warnIfMissed: false);
      expect(approved, 0);
    });
  });

  group('slide to confirm', () {
    testWidgets('drag past the end confirms; short drag does not', (t) async {
      var n = 0;
      await t.pumpWidget(host(SizedBox(width: 340, child: MizSlideToConfirm(onConfirmed: () async => n++))));
      final thumb = find.byIcon(Iconsax.arrow_right_3_copy);
      await t.drag(thumb, const Offset(80, 0));
      await t.pumpAndSettle();
      expect(n, 0);
      await t.drag(thumb, const Offset(400, 0));
      await t.pumpAndSettle();
      expect(n, 1);
      expect(find.text('Confirmed'), findsOneWidget);
    });
    testWidgets('screen readers can confirm with a tap action', (t) async {
      var n = 0;
      final h = t.ensureSemantics();
      await t.pumpWidget(host(SizedBox(width: 340, child: MizSlideToConfirm(onConfirmed: () async => n++))));
      t.semantics.tap(find.semantics.byLabel('Slide To Confirm'));
      await t.pumpAndSettle();
      expect(n, 1);
      h.dispose();
    });
    testWidgets('disabled does nothing', (t) async {
      var n = 0;
      await t.pumpWidget(host(SizedBox(width: 340, child: MizSlideToConfirm(enabled: false, onConfirmed: () async => n++))));
      await t.drag(find.byIcon(Iconsax.arrow_right_3_copy), const Offset(400, 0));
      await t.pumpAndSettle();
      expect(n, 0);
    });
  });

  group('sheets', () {
    testWidgets('approve sheet blocks when balance is too low', (t) async {
      await t.pumpWidget(
        host(
          Builder(
            builder: (c) => TextButton(
              onPressed: () => showMizApproveRequestSheet(
                c,
                balance: 100,
                request: const MizMoneyRequest(name: 'Ralph', amount: 100, fee: 50),
                onConfirm: () async {},
              ),
              child: const Text('open'),
            ),
          ),
        ),
      );
      await t.tap(find.text('open'));
      await t.pumpAndSettle();
      expect(find.text('Approve Request'), findsOneWidget);
      expect(find.textContaining('does not cover'), findsOneWidget);
    });
    testWidgets('filter sheet returns null range after clear all', (t) async {
      ({DateTime? from, DateTime? to})? result;
      await t.pumpWidget(
        host(
          Builder(
            builder: (c) => TextButton(
              onPressed: () async => result = await showMizFilterSheet(c, from: DateTime(2026, 1, 1)),
              child: const Text('open'),
            ),
          ),
        ),
      );
      await t.tap(find.text('open'));
      await t.pumpAndSettle();
      expect(find.text('01/01/2026'), findsOneWidget);
      await t.tap(find.text('Clear all'));
      await t.pump();
      await t.tap(find.text('Show Results'));
      await t.pumpAndSettle();
      expect(result, isNotNull);
      expect(result!.from, isNull);
    });
    testWidgets('biometric prompt offers PIN fallback', (t) async {
      String? r;
      await t.pumpWidget(
        host(
          Builder(
            builder: (c) => TextButton(onPressed: () async => r = await showMizBiometricPrompt(c), child: const Text('open')),
          ),
        ),
      );
      await t.tap(find.text('open'));
      await t.pumpAndSettle();
      await t.tap(find.text('Use PIN instead'));
      await t.pumpAndSettle();
      expect(r, 'pin');
    });
    testWidgets('confirm dialog resolves true', (t) async {
      bool? r;
      await t.pumpWidget(
        host(
          Builder(
            builder: (c) => TextButton(
              onPressed: () async => r = await showMizConfirmDialog(c, title: 'Log out?', confirmLabel: 'Logout'),
              child: const Text('open'),
            ),
          ),
        ),
      );
      await t.tap(find.text('open'));
      await t.pumpAndSettle();
      await t.tap(find.text('Logout'));
      await t.pumpAndSettle();
      expect(r, isTrue);
    });
  });

  group('forms', () {
    testWidgets('phone field groups digits in pairs and drops letters', (t) async {
      final c = TextEditingController();
      await t.pumpWidget(host(MizPhoneField(controller: c)));
      await t.enterText(find.byType(TextField), '0555a12345');
      expect(c.text, '05 55 12 34 5');
      expect(find.text('+213'), findsOneWidget);
    });
    testWidgets('password rules flip to checks', (t) async {
      await t.pumpWidget(host(MizPasswordRules(password: 'Mizan12!')));
      expect(find.byIcon(Icons.check_rounded), findsNWidgets(4));
    });
    testWidgets('choice group selects', (t) async {
      String? v;
      await t.pumpWidget(host(MizChoiceGroup<String>(value: null, onChanged: (x) => v = x, options: const [MizOption('m', 'Male'), MizOption('f', 'Female')])));
      await t.tap(find.text('Female'));
      expect(v, 'f');
    });
    testWidgets('select field picks from the sheet', (t) async {
      String? v;
      await t.pumpWidget(
        host(MizSelectField<String>(label: 'Wilaya', options: const [MizOption('16', 'Alger'), MizOption('31', 'Oran')], onChanged: (x) => v = x)),
      );
      await t.tap(find.text('Select'));
      await t.pumpAndSettle();
      await t.tap(find.text('Oran'));
      await t.pumpAndSettle();
      expect(v, '31');
    });
    testWidgets('copy field copies to clipboard', (t) async {
      String? copied;
      t.binding.defaultBinaryMessenger.setMockMethodCallHandler(SystemChannels.platform, (call) async {
        if (call.method == 'Clipboard.setData') copied = (call.arguments as Map)['text'] as String;
        return null;
      });
      await t.pumpWidget(host(const MizCopyField(label: 'ID', value: '127432321')));
      await t.tap(find.byTooltip('Copy'));
      await t.pump();
      expect(copied, '127432321');
      await t.pumpAndSettle(const Duration(seconds: 3));
    });
    testWidgets('consent checkbox toggles from the text', (t) async {
      var v = false;
      await t.pumpWidget(host(MizConsentCheckbox(value: v, onChanged: (x) => v = x, links: [('terms', () {})])));
      await t.tap(find.byType(Checkbox));
      expect(v, isTrue);
    });
  });

  group('content widgets', () {
    testWidgets('payment card tile: expired state and details', (t) async {
      var d = 0;
      await t.pumpWidget(host(MizPaymentCardTile(bank: 'Algérie Poste', last4: '2580', holder: 'John Doe', state: MizCardState.expired, onDetails: () => d++)));
      expect(find.text('Expired'), findsOneWidget);
      expect(find.text('**** **** **** 2580'), findsOneWidget);
      await t.tap(find.text('Details'));
      expect(d, 1);
    });
    testWidgets('notification tile + toolbar', (t) async {
      var marked = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              MizNotificationToolbar(filter: 0, total: 12, onFilter: (_) {}, onMarkAllRead: () => marked++),
              const MizNotificationTile(title: 'Bill Paid', body: 'Paid.', linkLabel: 'View more', time: '00:23', unread: true),
            ],
          ),
        ),
      );
      expect(find.text('12'), findsOneWidget);
      await t.tap(find.text('Mark all as read'));
      expect(marked, 1);
      expect(find.textContaining('View more', findRichText: true), findsOneWidget);
    });
    testWidgets('marketplace tiles', (t) async {
      var tapped = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              MizCategoryStrip(items: const [(Iconsax.element_3_copy, 'All'), (Iconsax.mobile_copy, 'Phone')], index: 0, onChanged: (_) => tapped++),
              SizedBox(
                height: 120,
                width: 120,
                child: MizBillerTile(name: 'Sonelgaz', badge: '2%', onTap: () => tapped++),
              ),
              const MizProductCard(title: '4G 10 GB', price: 1000, selected: true),
            ],
          ),
        ),
      );
      await t.tap(find.text('Phone'));
      await t.tap(find.text('Sonelgaz'));
      expect(tapped, 2);
      expect(find.text('1,000.00 DZD'), findsOneWidget);
    });
    testWidgets('settings + profile + kyc badge', (t) async {
      var out = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              const MizProfileHeader(name: 'Yacine', userId: '127432321', kyc: MizKycStatus.pending),
              MizSettingsSection(
                title: 'App Settings',
                children: [
                  const MizSettingsTile(icon: Iconsax.language_square_copy, title: 'Language', value: 'English'),
                  MizSettingsTile(icon: Iconsax.logout_copy, title: 'Logout', destructive: true, onTap: () => out++),
                ],
              ),
              const MizAppVersion(version: '1.0.3'),
            ],
          ),
        ),
      );
      expect(find.text('Pending'), findsOneWidget);
      expect(find.text('English'), findsOneWidget);
      await t.tap(find.text('Logout'));
      expect(out, 1);
    });
    testWidgets('document capture states', (t) async {
      var cap = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              MizDocumentCapture(kind: MizDocumentKind.idFront, onCapture: () => cap++),
              const MizDocumentCapture(kind: MizDocumentKind.idBack, state: MizCaptureState.error),
            ],
          ),
        ),
      );
      await t.tap(find.text('Front of ID card'));
      expect(cap, 1);
      expect(find.text('Photo unclear, try again'), findsOneWidget);
    });
    testWidgets('empty state action', (t) async {
      var n = 0;
      await t.pumpWidget(host(MizEmptyState(tone: MizEmptyTone.error, title: 'Oops', actionLabel: 'Try again', onAction: () => n++)));
      await t.tap(find.text('Try again'));
      expect(n, 1);
    });
    testWidgets('amount suggestions', (t) async {
      double? v;
      await t.pumpWidget(host(MizAmountSuggestions(onSelected: (x) => v = x)));
      await t.tap(find.text('1,000 DZD'));
      expect(v, 1000);
    });
    testWidgets('alert banner action + recent recipients', (t) async {
      var n = 0;
      await t.pumpWidget(
        host(
          Column(
            children: [
              MizAlertBanner(title: 'One Last Step!', actionLabel: 'Continue', onAction: () => n++),
              MizRecentRecipients(
                people: const [MizPerson(name: 'Jenny Wilson')],
                onSelected: (_) => n++,
              ),
            ],
          ),
        ),
      );
      await t.tap(find.text('Continue'));
      await t.tap(find.text('Jenny Wilson'));
      expect(n, 2);
    });
    testWidgets('RTL renders the activity tile and tabs without overflow', (t) async {
      await t.pumpWidget(
        host(
          dir: TextDirection.rtl,
          Column(
            children: [
              MizSegmentedTabs(tabs: const [MizTab('المعاملات'), MizTab('الطلبات', count: 3)], index: 1, onChanged: (_) {}),
              const MizActivityTile(title: 'ياسين', type: 'إرسال', amount: 200, time: '11:00:00'),
            ],
          ),
        ),
      );
      expect(t.takeException(), isNull);
    });
  });
}

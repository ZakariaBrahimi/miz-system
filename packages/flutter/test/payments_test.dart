import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:miz_design/miz_design.dart';

/// Full-screen host with animations off, for pages, sheets and flows.
Widget app(Widget home) => MaterialApp(
  theme: MizTheme.app(),
  builder: (context, child) => MediaQuery(data: MediaQuery.of(context).copyWith(disableAnimations: true), child: child!),
  home: home,
);

/// Use a phone-size window (390×844) so full screens fit.
void phone(WidgetTester tester) {
  tester.view.physicalSize = const Size(1170, 2532);
  tester.view.devicePixelRatio = 3;
  addTearDown(tester.view.reset);
}

/// Small widget on a page.
Widget host(Widget child) => app(
  Scaffold(
    body: SingleChildScrollView(padding: const EdgeInsets.all(16), child: child),
  ),
);

Finder field(String hint) => find.byWidgetPredicate((w) => w is TextField && w.decoration?.hintText == hint);
Finder otpInput() => find.descendant(of: find.byType(MizOtpField), matching: find.byType(TextField));
Finder key(String digit) => find.descendant(of: find.byType(MizKeypad), matching: find.text(digit));

const cards = [
  MizSavedCard(id: 'c1', brand: MizCardBrand.edahabia, last4: '2378', bank: 'Algérie Poste', isDefault: true),
  MizSavedCard(id: 'c2', brand: MizCardBrand.cib, last4: '4410', bank: 'BNA'),
];
const banks = [MizBank('ap', 'Algérie Poste (Edahabia)'), MizBank('bna', 'BNA')];

void main() {
  group('money format (same rules as web)', () {
    test('formatDZD', () {
      expect(formatDZD(7560), '7,560.00 DZD');
      expect(formatDZD(1234567.891), '1,234,567.89 DZD');
      expect(formatDZD(0.5, currency: false), '0.50');
      expect(formatDZD(-20), '-20.00 DZD');
    });
    test('formatAmountInput and parseAmount', () {
      expect(formatAmountInput('1234567.891'), '1,234,567.89');
      expect(formatAmountInput('00012'), '12');
      expect(formatAmountInput('.5'), '0.5');
      expect(formatAmountInput('12a3.4.5'), '123.45');
      expect(parseAmount('1,234,567.89'), 1234567.89);
      expect(parseAmount(''), isNull);
    });
  });

  testWidgets('MizAmountInput: preset picks the amount, out-of-range shows the minimum', (tester) async {
    double? value = 200;
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => MizAmountInput(value: value, min: 500, max: 100000, balance: 13000, onChanged: (v) => setState(() => value = v)),
        ),
      ),
    );
    expect(find.text('Minimum amount is 500.00 DZD'), findsOneWidget);
    expect(find.textContaining('13,000.00 DZD', findRichText: true), findsOneWidget);
    await tester.tap(find.text('1,000'));
    await tester.pumpAndSettle();
    expect(value, 1000);
    expect(find.textContaining('Minimum'), findsNothing);
  });

  testWidgets('MizMoneySummary shows Free for a 0 fee', (tester) async {
    await tester.pumpWidget(
      host(const MizMoneySummary(rows: [MizMoneyRow('Amount', 7500), MizMoneyRow('Fee', 0, isFee: true)], total: MizMoneyRow('Total', 7500))),
    );
    expect(find.text('Free'), findsOneWidget);
    expect(find.text('7,500.00 DZD'), findsNWidgets(2));
  });

  test('MizCardRow refuses anything but the last 4 digits', () {
    expect(() => MizCardRow(brand: MizCardBrand.cib, last4: '4111111111111111'), throwsAssertionError);
  });

  testWidgets('MizPinPad submits on the last digit and clears after an error', (tester) async {
    final pins = <String>[];
    String? error;
    await tester.pumpWidget(
      host(
        StatefulBuilder(
          builder: (context, setState) => MizPinPad(
            errorText: error,
            onCompleted: (p) {
              pins.add(p);
              setState(() => error = 'Wrong PIN. 2 attempts left.');
            },
          ),
        ),
      ),
    );
    for (final d in ['1', '2', '3', '4']) {
      await tester.tap(key(d));
    }
    await tester.pumpAndSettle();
    expect(pins, ['1234']);
    expect(find.text('Wrong PIN. 2 attempts left.'), findsOneWidget);
    await tester.tap(key('5'));
    await tester.pumpAndSettle();
    expect(find.text('Wrong PIN. 2 attempts left.'), findsNothing, reason: 'typing again hides the old error');
  });

  testWidgets('MizCvvInput hides the digits', (tester) async {
    await tester.pumpWidget(host(const MizCvvInput(last4: '2378')));
    await tester.enterText(otpInput(), '123');
    await tester.pumpAndSettle();
    expect(find.text('•'), findsNWidgets(3));
    expect(find.text('1'), findsNothing);
    expect(find.textContaining('ending in 2378'), findsOneWidget);
  });

  testWidgets('MizAddCardForm validates on submit and sends digits only', (tester) async {
    MizAddCardValues? sent;
    phone(tester);
    await tester.pumpWidget(app(MizAddCardForm(banks: banks, now: DateTime(2026, 12), onSubmit: (v) => sent = v)));
    await tester.tap(find.text('Save card and continue'));
    await tester.pumpAndSettle();
    expect(find.text('Choose your bank'), findsOneWidget);
    expect(find.text('Enter the 16 digits on the front of your card'), findsOneWidget);
    expect(sent, isNull);

    await tester.tap(find.text('e.g. Algérie Poste'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('BNA'));
    await tester.pumpAndSettle();
    await tester.enterText(field('0000 0000 0000 0000'), '6280123412341234');
    await tester.enterText(field('As printed on the card'), 'AMINA BENALI');
    await tester.enterText(field('MM/YY'), '1126');
    await tester.pumpAndSettle();
    expect(find.text('6280 1234 1234 1234'), findsOneWidget);
    expect(find.text('Edahabia'), findsOneWidget);
    await tester.tap(find.text('Save card and continue'));
    await tester.pumpAndSettle();
    expect(find.text('This card has expired'), findsOneWidget);

    await tester.enterText(field('MM/YY'), '1230');
    await tester.pumpAndSettle();
    await tester.tap(find.text('Save card and continue'));
    await tester.pumpAndSettle();
    expect(sent?.number, '6280123412341234');
    expect(sent?.bank, 'bna');
    expect(sent?.expiry, '12/30');
    expect(sent?.save, isTrue);
  });

  group('MizTopupFlow', () {
    Widget flow({List<MizSavedCard> withCards = cards, VoidCallback? onDone}) => app(
      MizTopupFlow(
        balance: 13000,
        cards: withCards,
        banks: banks,
        onPay: ({required amount, required cardId, required cvv}) async => '+213 •• •• •• 47',
        onVerify: (code) async => switch (code) {
          '000000' => const MizTopupWrongCode(),
          '111111' => const MizTopupFailed('Not enough funds on this card. No money was taken from your card.'),
          _ => const MizTopupSuccess(newBalance: 14000, operationId: 'TU-1', date: '12 Dec 2026, 08:06'),
        },
        onAddCard: (v) async => MizSavedCard(id: 'new', brand: MizCardBrand.cib, last4: v.number.substring(12)),
        onDone: onDone ?? () {},
      ),
    );

    Future<void> payWithCvv(WidgetTester tester) async {
      await tester.tap(find.text('1,000'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Top up 1,000.00 DZD'));
      await tester.pumpAndSettle();
      expect(find.text('Confirm CVV'), findsOneWidget);
      await tester.enterText(otpInput(), '123');
      await tester.pumpAndSettle();
      await tester.tap(find.text('Pay 1,000.00 DZD'));
      await tester.pumpAndSettle();
      expect(find.text('Enter the SMS code'), findsOneWidget);
    }

    testWidgets('wrong code, then success, then Done', (tester) async {
      var done = 0;
      phone(tester);
      await tester.pumpWidget(flow(onDone: () => done++));
      expect(find.text('Edahabia •••• 2378'), findsOneWidget, reason: 'default card is preselected');
      await payWithCvv(tester);

      await tester.enterText(otpInput(), '000000');
      await tester.pumpAndSettle();
      expect(find.text('That code is not right. Try again.'), findsOneWidget);

      await tester.enterText(otpInput(), '123456');
      await tester.pumpAndSettle();
      expect(find.text('Balance topped up'), findsOneWidget);
      expect(find.textContaining('New balance: 14,000.00 DZD', findRichText: true), findsOneWidget);
      await tester.tap(find.text('Done'));
      expect(done, 1);
    });

    testWidgets('failure, then Use another card', (tester) async {
      phone(tester);
      await tester.pumpWidget(flow());
      await payWithCvv(tester);
      await tester.enterText(otpInput(), '111111');
      await tester.pumpAndSettle();
      expect(find.text("Top-up didn't go through"), findsOneWidget);
      expect(find.textContaining('Not enough funds'), findsOneWidget);

      await tester.tap(find.text('Use another card'));
      await tester.pumpAndSettle();
      expect(find.text('Choose a card'), findsOneWidget);
      await tester.tap(find.text('CIB •••• 4410'));
      await tester.pumpAndSettle();
      expect(find.text('CIB •••• 4410'), findsOneWidget);
      expect(find.text('Top up 1,000.00 DZD'), findsOneWidget, reason: 'the amount is kept');
    });

    testWidgets('no saved card: add one and it is selected', (tester) async {
      phone(tester);
      await tester.pumpWidget(flow(withCards: const []));
      expect(find.text('No card saved yet'), findsOneWidget);
      await tester.tap(find.text('Add a card to continue'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('e.g. Algérie Poste'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('BNA'));
      await tester.pumpAndSettle();
      await tester.enterText(field('0000 0000 0000 0000'), '4000123412344242');
      await tester.enterText(field('As printed on the card'), 'AMINA BENALI');
      await tester.enterText(field('MM/YY'), '1239');
      await tester.pumpAndSettle();
      await tester.tap(find.text('Save card and continue'));
      await tester.pumpAndSettle();
      expect(find.text('CIB •••• 4242'), findsOneWidget);
    });
  });

  testWidgets('MizSendMoneyReview: wrong PIN shows the message, right PIN sends', (tester) async {
    var sent = 0;
    phone(tester);
    await tester.pumpWidget(
      app(
        MizSendMoneyReview(
          recipient: const MizRecipient(name: 'Amina Benali', phone: '+213 •• •• •• 12'),
          amount: 15000,
          purpose: 'Family support',
          balance: 20500,
          onEdit: () {},
          onSend: (pin) async {
            if (pin != '1234') throw const MizFlowException('Wrong PIN. 2 attempts left.');
          },
          onSent: () => sent++,
        ),
      ),
    );
    expect(find.text('AB'), findsOneWidget);
    expect(find.text('Balance after sending: 5,500.00 DZD'), findsOneWidget);
    await tester.tap(find.text('Send 15,000.00 DZD'));
    await tester.pumpAndSettle();
    for (final d in ['9', '9', '9', '9']) {
      await tester.tap(key(d));
    }
    await tester.pumpAndSettle();
    expect(find.text('Wrong PIN. 2 attempts left.'), findsOneWidget);
    for (final d in ['1', '2', '3', '4']) {
      await tester.tap(key(d));
    }
    await tester.pumpAndSettle();
    expect(sent, 1);
    expect(find.text('Enter your PIN'), findsNothing);
  });

  testWidgets('MizSendMoneyReview blocks sending more than the balance', (tester) async {
    phone(tester);
    await tester.pumpWidget(
      app(
        MizSendMoneyReview(
          recipient: const MizRecipient(name: 'Amina', phone: '+213 •• •• •• 12'),
          amount: 30000,
          balance: 20500,
          onEdit: () {},
          onSend: (_) async {},
        ),
      ),
    );
    expect(find.text('Not enough balance. You have 20,500.00 DZD.'), findsOneWidget);
    await tester.tap(find.text('Send 30,000.00 DZD'));
    await tester.pumpAndSettle();
    expect(find.text('Enter your PIN'), findsNothing);
  });

  testWidgets('block screens fit at 2x text size and in right-to-left', (tester) async {
    phone(tester);
    final screens = <Widget>[
      MizTopupAmount(balance: 13000, card: cards.first, initialAmount: 1000, onChangeCard: () {}, onAddCard: () {}, onSubmit: (_) {}, onBack: () {}),
      MizTopupAmount(balance: 13000, onChangeCard: () {}, onAddCard: () {}, onSubmit: (_) {}),
      MizAddCardForm(banks: banks, onSubmit: (_) {}, onBack: () {}, errorText: "We couldn't add this card. Check the details and try again."),
      MizSendMoneyReview(
        recipient: const MizRecipient(name: 'Amina Benali', phone: '+213 •• •• •• 12'),
        amount: 15000,
        purpose: 'Family support',
        note: 'For the rent this month',
        balance: 20500,
        onEdit: () {},
        onSend: (_) async {},
        onBack: () {},
      ),
    ];
    for (final screen in screens) {
      for (final dir in TextDirection.values) {
        await tester.pumpWidget(
          MaterialApp(
            theme: MizTheme.app(),
            builder: (context, child) => MediaQuery(
              data: MediaQuery.of(context).copyWith(disableAnimations: true, textScaler: const TextScaler.linear(2)),
              child: Directionality(textDirection: dir, child: child!),
            ),
            home: screen,
          ),
        );
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull, reason: '${screen.runtimeType} $dir');
      }
    }
  });
}

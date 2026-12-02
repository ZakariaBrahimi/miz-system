import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';

Widget host(Widget child, {ThemeData? theme, bool reduceMotion = false, TextDirection dir = TextDirection.ltr}) => MaterialApp(
  theme: theme ?? MizTheme.app(),
  home: MediaQuery(
    data: MediaQueryData(disableAnimations: reduceMotion),
    child: Directionality(
      textDirection: dir,
      child: Scaffold(
        body: Center(
          child: Padding(padding: const EdgeInsets.all(16), child: child),
        ),
      ),
    ),
  ),
);

void main() {
  group('tokens', () {
    test('palette fix: primary 700 sits between 600 and 800', () {
      double lum(Color c) => c.computeLuminance();
      expect(lum(MizColors.primary700), lessThan(lum(MizColors.primary600)));
      expect(lum(MizColors.primary700), greaterThan(lum(MizColors.primary800)));
    });
    test('themes carry product sizes', () {
      expect(MizTheme.app().extension<MizThemeData>()!.inputHeight, 48);
      expect(MizTheme.partner().extension<MizThemeData>()!.controlHeightMd, 44);
      expect(MizTheme.app().extension<MizThemeData>()!.strongWeight, FontWeight.w700);
      expect(MizTheme.partner().extension<MizThemeData>()!.strongWeight, FontWeight.w600);
    });
  });

  testWidgets('MizMotion zeroes durations when animations are disabled', (tester) async {
    late MizMotion m;
    await tester.pumpWidget(
      host(
        Builder(
          builder: (c) {
            m = MizMotion.of(c);
            return const SizedBox();
          },
        ),
        reduceMotion: true,
      ),
    );
    expect(m.reduced, isTrue);
    expect(m.base, Duration.zero);
  });

  testWidgets('MizButton keeps its width while loading and ignores taps', (tester) async {
    var taps = 0;
    Widget build(bool loading) => host(MizButton(label: 'Pay 1,000 DZD', loading: loading, onPressed: () => taps++));
    await tester.pumpWidget(build(false));
    final idleWidth = tester.getSize(find.byType(MizButton)).width;
    await tester.tap(find.byType(MizButton));
    expect(taps, 1);
    await tester.pumpWidget(build(true));
    await tester.pump(const Duration(milliseconds: 200));
    expect(tester.getSize(find.byType(MizButton)).width, idleWidth);
    expect(find.byType(MizDotsSpinner), findsOneWidget);
    await tester.tap(find.byType(MizButton));
    expect(taps, 1);
    await tester.pumpWidget(const SizedBox());
    await tester.pump(const Duration(seconds: 1)); // let delayed dot animations finish
  });

  testWidgets('MizTextField shows error text and toggles password', (tester) async {
    await tester.pumpWidget(host(const MizTextField(label: 'Password', obscure: true, initialValue: 'secret', errorText: 'Too short')));
    await tester.pumpAndSettle();
    expect(find.text('Too short'), findsOneWidget);
    TextField field() => tester.widget<TextField>(find.byType(TextField));
    expect(field().obscureText, isTrue);
    await tester.tap(find.byTooltip('Show password'));
    await tester.pumpAndSettle();
    expect(field().obscureText, isFalse);
  });

  testWidgets('MizOtpField completes after all digits', (tester) async {
    String? done;
    await tester.pumpWidget(host(MizOtpField(onCompleted: (v) => done = v)));
    await tester.enterText(find.byType(TextField), '567005');
    await tester.pumpAndSettle();
    expect(done, '567005');
    expect(find.text('5'), findsNWidgets(2));
  });

  testWidgets('MizOtpField shows the error message', (tester) async {
    await tester.pumpWidget(host(const MizOtpField(status: MizOtpStatus.error, errorText: 'Incorrect code. Please try again', autofocus: false)));
    await tester.pumpAndSettle();
    expect(find.text('Incorrect code. Please try again'), findsOneWidget);
  });

  testWidgets('MizKeypad emits digits, dot and delete', (tester) async {
    final typed = <String>[];
    await tester.pumpWidget(host(MizKeypad(onDigit: typed.add, onDot: () => typed.add('.'), onDelete: () => typed.add('<'))));
    await tester.tap(find.text('7'));
    await tester.tap(find.text('.'));
    await tester.tap(find.bySemanticsLabel('Delete'));
    expect(typed, ['7', '.', '<']);
  });

  testWidgets('MizQuickAction routes locked taps to onLockedTap', (tester) async {
    var locked = 0, normal = 0;
    await tester.pumpWidget(
      host(
        SizedBox(
          width: 108.67,
          child: MizQuickAction(icon: Iconsax.send_2_copy, label: 'Send', locked: true, onTap: () => normal++, onLockedTap: () => locked++),
        ),
      ),
    );
    expect(find.text('KYC Required'), findsOneWidget);
    await tester.tap(find.byType(MizQuickAction));
    expect((locked, normal), (1, 0));
  });

  testWidgets('MizBottomNav selects tabs (and works RTL)', (tester) async {
    var index = 0;
    const items = [
      MizNavItem(icon: Iconsax.home_2_copy, activeIcon: Iconsax.home_2, label: 'Home'),
      MizNavItem(icon: Iconsax.shop_copy, activeIcon: Iconsax.shop, label: 'Marketplace'),
      MizNavItem(icon: Iconsax.scan_barcode_copy, activeIcon: Iconsax.scan_barcode, label: 'QR Code'),
    ];
    await tester.pumpWidget(
      MaterialApp(
        theme: MizTheme.app(),
        home: Directionality(
          textDirection: TextDirection.rtl,
          child: Scaffold(
            bottomNavigationBar: MizBottomNav(items: items, currentIndex: index, onTap: (i) => index = i),
          ),
        ),
      ),
    );
    await tester.tap(find.text('QR Code'));
    expect(index, 2);
  });

  testWidgets('MizBalanceCard hides with blur and keeps layout', (tester) async {
    await tester.pumpWidget(host(const MizBalanceCard(balance: 7425, spent: 1460, earned: 2460)));
    await tester.pumpAndSettle();
    final size = tester.getSize(find.byType(MizBalanceCard));
    await tester.tap(find.byTooltip('Hide balance'));
    await tester.pumpAndSettle();
    expect(find.byTooltip('Show balance'), findsOneWidget);
    expect(tester.getSize(find.byType(MizBalanceCard)), size);
  });

  testWidgets('MizResultMark renders for success and failure', (tester) async {
    await tester.pumpWidget(host(const Row(children: [MizResultMark(haptics: false), MizResultMark(success: false, haptics: false)])));
    await tester.pumpAndSettle();
    expect(find.bySemanticsLabel('Success'), findsOneWidget);
    expect(find.bySemanticsLabel('Failed'), findsOneWidget);
  });
}

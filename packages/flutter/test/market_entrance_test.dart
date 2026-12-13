import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';

Widget host(Widget child) => MaterialApp(
  theme: MizTheme.app(),
  builder: (c, w) => MediaQuery(data: MediaQuery.of(c).copyWith(disableAnimations: true), child: w!),
  home: Scaffold(body: ListView(children: [child])),
);

void main() {
  testWidgets('service grid reports the tapped index and reads badge', (t) async {
    int? tapped;
    await t.pumpWidget(
      host(
        MizServiceGrid(
          items: const [
            MizService(Iconsax.mobile_copy, 'Phone'),
            MizService(Iconsax.receipt_2_copy, 'Bills', badge: '2%'),
          ],
          onTap: (i) => tapped = i,
        ),
      ),
    );
    await t.tap(find.text('Bills'));
    expect(tapped, 1);
    expect(find.bySemanticsLabel('Bills, 2%'), findsOneWidget);
  });

  testWidgets('pay again card formats amount and is one button', (t) async {
    var taps = 0;
    await t.pumpWidget(host(MizPayAgainCard(name: 'Djezzy', amount: 1000, detail: '0770 12 34 56', onTap: () => taps++)));
    expect(find.text('1,000.00 DZD'), findsOneWidget);
    expect(find.bySemanticsLabel('Pay Djezzy again, 1,000.00 DZD, 0770 12 34 56'), findsOneWidget);
    await t.tap(find.text('Djezzy'));
    expect(taps, 1);
  });

  testWidgets('shelf shows See all and items', (t) async {
    var seeAll = 0;
    await t.pumpWidget(
      host(
        MizShelf(
          title: 'Bills',
          onSeeAll: () => seeAll++,
          children: [MizShelfTile(name: 'Sonelgaz', caption: 'Bills', badge: '2%', onTap: () {})],
        ),
      ),
    );
    expect(find.text('Sonelgaz'), findsOneWidget);
    await t.tap(find.text('See all'));
    expect(seeAll, 1);
  });

  testWidgets('search launcher and result highlight', (t) async {
    var opened = false;
    await t.pumpWidget(
      host(
        Column(
          children: [
            MizSearchLauncher(onTap: () => opened = true),
            MizSearchResultTile(name: 'Sonelgaz', category: 'Bills', query: 'so', onTap: () {}),
            MizRecentSearchChip(label: 'PUBG', onTap: () {}, onRemove: () {}),
          ],
        ),
      ),
    );
    await t.tap(find.text('Search services'));
    expect(opened, isTrue);
    expect(find.byTooltip('Remove PUBG'), findsOneWidget);
    expect(find.bySemanticsLabel('Sonelgaz, Bills'), findsOneWidget);
  });
}

// Full-screen demos built only from miz_design widgets. They mirror the mobile Figma file
// (Mizaniya Pay app) and are interactive so the docs previews behave like the app.
import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';

const _navItems = [
  MizNavItem(icon: Iconsax.home_2_copy, activeIcon: Iconsax.home_2, label: 'Home'),
  MizNavItem(icon: Iconsax.shop_copy, activeIcon: Iconsax.shop, label: 'Marketplace'),
  MizNavItem(icon: Iconsax.scan_barcode_copy, activeIcon: Iconsax.scan_barcode, label: 'QR Code'),
  MizNavItem(icon: Iconsax.note_copy, activeIcon: Iconsax.note, label: 'Activities'),
  MizNavItem(icon: Iconsax.category_copy, activeIcon: Iconsax.category, label: 'More'),
];

Widget _nav(int i) => MizBottomNav(items: _navItems, currentIndex: i, onTap: (_) {});

Future<void> _wait([int ms = 900]) => Future<void>.delayed(Duration(milliseconds: ms));

// ───────────────────────────── Home ─────────────────────────────

class HomeScreenDemo extends StatefulWidget {
  const HomeScreenDemo({super.key, this.kycDone = false});
  final bool kycDone;
  @override
  State<HomeScreenDemo> createState() => _HomeScreenDemoState();
}

class _HomeScreenDemoState extends State<HomeScreenDemo> {
  double balance = 0;
  int unread = 1;

  @override
  Widget build(BuildContext context) {
    final locked = !widget.kycDone;
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizBrandAppBar(backgroundColor: MizColors.gray50, notificationCount: unread, onNotifications: () => setState(() => unread = 0)),
      floatingActionButton: MizFab(onPressed: () => setState(() => balance += 500)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.fromLTRB(8, 8, 8, 12),
            decoration: BoxDecoration(color: MizColors.white, borderRadius: BorderRadius.circular(MizRadius.xl), boxShadow: MizShadows.sm),
            child: Column(
              children: [
                MizBalanceCard(balance: balance, spent: 0, earned: 0),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.send_2_copy, label: 'Send', locked: locked, onTap: () {}),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.add_circle_copy, label: 'Top up', onTap: () => setState(() => balance += 1000)),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: MizQuickAction(icon: Iconsax.money_change_copy, label: 'Request', locked: locked, onTap: () {}),
                    ),
                  ],
                ),
                if (locked) ...[
                  const SizedBox(height: 12),
                  MizAlertBanner(
                    title: 'One Last Step!',
                    message: "Unlock all Mizaniya Pay's features by filling in the needed information in all security.",
                    actionLabel: 'Continue',
                    onAction: () {},
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: MizColors.white, borderRadius: BorderRadius.circular(MizRadius.xl)),
            child: const MizPromoCarousel(
              title: 'News and offers',
              pages: [
                MizPromoSlide(title: 'Enjoy 10% Cash Back', subtitle: 'On your first marketplace payment.'),
                MizPromoSlide(
                  title: 'Pay bills in seconds',
                  subtitle: 'Electricity, water and internet.',
                  icon: Iconsax.receipt_2_copy,
                  colors: [Color(0xFF2B6B3E), Color(0xFF3D9456)],
                ),
                MizPromoSlide(
                  title: 'Invite a friend',
                  subtitle: 'Both of you get a reward.',
                  icon: Iconsax.gift_copy,
                  colors: [Color(0xFF6F42E8), Color(0xFF9B7BFF)],
                ),
              ],
            ),
          ),
          const SizedBox(height: 80),
        ],
      ),
      bottomNavigationBar: _nav(0),
    );
  }
}

// ───────────────────────────── Activity (new design) ─────────────────────────────

class _Tx {
  const _Tx(this.title, this.type, this.amount, this.incoming, {this.status = MizActivityStatus.none, this.icon, this.brand, this.brandColor});
  final String title;
  final String type;
  final double amount;
  final bool incoming;
  final MizActivityStatus status;
  final IconData? icon;
  final String? brand;
  final Color? brandColor;
}

const _txToday = [
  _Tx('Yacine Haired', 'Send', 200, false, icon: Iconsax.send_2_copy),
  _Tx('Yacine Haired', 'Received', 200, true, icon: Iconsax.receive_square_copy),
  _Tx('BNA Bank', 'Top-Up', 200, true, status: MizActivityStatus.success, brand: 'BNA Bank', brandColor: Color(0xFF3D9456)),
];
const _txSep = [
  _Tx('033 327 220', 'Internet top-up', 200, false, status: MizActivityStatus.success, brand: 'Idoom', brandColor: Color(0xFF5B2A86)),
  _Tx('05 578 37 20', 'Mobile top-up', 200, false, status: MizActivityStatus.failed, brand: 'Ooredoo', brandColor: Color(0xFFE30613)),
];
const _txOld = [_Tx('Mizaniya Pay', 'Reward', 200, true, icon: Iconsax.gift_copy)];

class ActivityScreenDemo extends StatefulWidget {
  const ActivityScreenDemo({super.key, this.initialTab = 0, this.startLoading = true});
  final int initialTab;
  final bool startLoading;
  @override
  State<ActivityScreenDemo> createState() => _ActivityScreenDemoState();
}

class _ActivityScreenDemoState extends State<ActivityScreenDemo> {
  late int tab = widget.initialTab;
  late bool loading = widget.startLoading;
  String query = '';
  ({DateTime? from, DateTime? to})? range;
  final pending = <String>['Yacine Haired', 'Sara Ali', 'Karim Belkacem'];
  String? busy;

  @override
  void initState() {
    super.initState();
    if (loading) _load();
  }

  Future<void> _load() async {
    setState(() => loading = true);
    await _wait(1200);
    if (mounted) setState(() => loading = false);
  }

  List<_Tx> _f(List<_Tx> l) => query.isEmpty ? l : l.where((t) => '${t.title} ${t.type}'.toLowerCase().contains(query.toLowerCase())).toList();

  Widget _lead(_Tx t) => t.brand != null
      ? MizBrandMark(name: t.brand!, color: t.brandColor!, size: 36, circle: true)
      : CircleAvatar(
          radius: 18,
          backgroundColor: MizColors.gray50,
          child: Icon(t.icon, size: 18, color: MizColors.primary500),
        );

  Future<void> _approve(String name) async {
    final ok = await showMizApproveRequestSheet(
      context,
      balance: 13000,
      request: MizMoneyRequest(name: name, userId: '2945878', amount: 100, purpose: 'Coffee', dateTime: '12/12/2025 at 08:08:08', fee: 50),
      onConfirm: () async {
        final r = await showMizBiometricPrompt(context);
        if (r == 'pin') await _wait(300);
        await _wait(600);
      },
    );
    if (ok == true && mounted) {
      setState(() => pending.remove(name));
      MizToast.show(context, title: 'Request approved', description: '100.00 DZD sent to $name', tone: MizToastTone.success);
    }
  }

  Future<void> _reject(String name) async {
    final ok = await showMizConfirmDialog(
      context,
      title: 'Reject request?',
      message: '$name will be told you declined.',
      confirmLabel: 'Reject',
      destructive: true,
    );
    if (ok != true) return;
    setState(() => busy = name);
    await _wait(700);
    if (!mounted) return;
    setState(() {
      busy = null;
      pending.remove(name);
    });
    MizToast.show(context, title: 'Request rejected', tone: MizToastTone.info);
  }

  @override
  Widget build(BuildContext context) {
    final sections = [('Today', _f(_txToday)), ('Tue, Sep 15', _f(_txSep)), ('Tue, Sep 15', _f(_txOld))].where((s) => s.$2.isNotEmpty).toList();
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizBrandAppBar(notificationCount: 2, onNotifications: () {}),
      body: Column(
        children: [
          Container(
            color: MizColors.white,
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
            child: MizSegmentedTabs(
              tabs: [
                const MizTab('Transactions'),
                MizTab('Requests', count: pending.length),
              ],
              index: tab,
              onChanged: (i) {
                setState(() => tab = i);
                _load();
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: MizSearchBar(
              onChanged: (q) => setState(() => query = q),
              activeFilters: range == null ? 0 : 1,
              onFilter: () async {
                final r = await showMizFilterSheet(context, from: range?.from, to: range?.to);
                if (r != null) {
                  setState(() => range = (r.from == null && r.to == null) ? null : r);
                  _load();
                }
              },
            ),
          ),
          Expanded(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 250),
              child: loading
                  ? ListView(
                      key: const ValueKey('loading'),
                      padding: const EdgeInsets.all(16),
                      children: [
                        if (tab == 1) ...[const MizShortcutBar(label: 'My Requests'), const SizedBox(height: 12)],
                        for (var i = 0; i < 3; i++) ...[
                          MizSectionCard(
                            children: [MizListSkeleton(rows: tab == 0 ? 3 : 1, kind: tab == 0 ? MizSkeletonKind.row : MizSkeletonKind.request)],
                          ),
                          const SizedBox(height: 12),
                        ],
                      ],
                    )
                  : tab == 0
                  ? ListView(
                      key: const ValueKey('tx'),
                      padding: const EdgeInsets.all(16),
                      children: [
                        if (sections.isEmpty)
                          const MizEmptyState(title: 'No results', message: 'Try another name, number or type.', icon: Iconsax.search_normal_1_copy),
                        for (var s = 0; s < sections.length; s++) ...[
                          MizSectionCard(
                            title: sections[s].$1,
                            index: s,
                            children: [
                              for (var i = 0; i < sections[s].$2.length; i++)
                                MizActivityTile(
                                  leading: _lead(sections[s].$2[i]),
                                  title: sections[s].$2[i].title,
                                  type: sections[s].$2[i].type,
                                  amount: sections[s].$2[i].amount,
                                  incoming: sections[s].$2[i].incoming,
                                  status: sections[s].$2[i].status,
                                  time: '11:00:00',
                                  onTap: () {},
                                ),
                            ],
                          ),
                          const SizedBox(height: 12),
                        ],
                      ],
                    )
                  : ListView(
                      key: const ValueKey('rq'),
                      padding: const EdgeInsets.all(16),
                      children: [
                        MizShortcutBar(
                          label: 'My Requests',
                          onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const MyRequestsScreenDemo())),
                        ),
                        const SizedBox(height: 12),
                        if (pending.isEmpty)
                          const MizEmptyState(
                            title: 'No pending requests',
                            message: 'When someone asks you for money it shows up here.',
                            icon: Iconsax.money_recive_copy,
                          )
                        else
                          MizSectionCard(
                            title: 'Pending Requests',
                            children: [
                              for (var i = 0; i < pending.length; i++) ...[
                                if (i > 0) const SizedBox(height: 8),
                                MizRequestCard(
                                  key: ValueKey(pending[i]),
                                  index: i,
                                  name: pending[i],
                                  userId: '2945878',
                                  amount: 10020,
                                  time: '12/12/2022 - 11:00:00',
                                  busy: busy == pending[i],
                                  onApprove: () => _approve(pending[i]),
                                  onReject: () => _reject(pending[i]),
                                ),
                              ],
                              const SizedBox(height: 4),
                            ],
                          ),
                      ],
                    ),
            ),
          ),
        ],
      ),
      bottomNavigationBar: _nav(3),
    );
  }
}

class MyRequestsScreenDemo extends StatefulWidget {
  const MyRequestsScreenDemo({super.key});
  @override
  State<MyRequestsScreenDemo> createState() => _MyRequestsScreenDemoState();
}

class _MyRequestsScreenDemoState extends State<MyRequestsScreenDemo> {
  int tab = 0;
  final sent = ['Bessie Cooper', 'Kristin Watson', 'Jacob Jones', 'Jerome Bell'];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: const MizAppBar(title: 'My Requests'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MizSegmentedTabs(
            style: MizSegmentedStyle.outlined,
            tabs: const [MizTab('Pending'), MizTab('Rejected')],
            index: tab,
            onChanged: (i) => setState(() => tab = i),
          ),
          const SizedBox(height: 12),
          if (tab == 1)
            const MizEmptyState(title: 'No rejected requests', icon: Iconsax.tick_circle_copy)
          else
            for (final (title, names) in [('Today', sent.take(1)), ('Tue, Sep 15', sent.skip(1))]) ...[
              MizSectionCard(
                title: title,
                children: [
                  for (final n in names) ...[
                    MizRequestCard(
                      name: n,
                      userId: '2945878',
                      amount: 10020,
                      time: '11:00:00',
                      direction: MizRequestDirection.sent,
                      onEdit: () {},
                      onCancel: () async {
                        final ok = await showMizConfirmDialog(
                          context,
                          title: 'Cancel this request?',
                          confirmLabel: 'Cancel request',
                          cancelLabel: 'Keep',
                          destructive: true,
                        );
                        if (ok == true) setState(() => sent.remove(n));
                      },
                    ),
                    const SizedBox(height: 8),
                  ],
                ],
              ),
              const SizedBox(height: 12),
            ],
        ],
      ),
      bottomNavigationBar: _nav(3),
    );
  }
}

// ───────────────────────────── Send money ─────────────────────────────

class SendMoneyScreenDemo extends StatefulWidget {
  const SendMoneyScreenDemo({super.key});
  @override
  State<SendMoneyScreenDemo> createState() => _SendMoneyScreenDemoState();
}

class _SendMoneyScreenDemoState extends State<SendMoneyScreenDemo> {
  int tab = 0;
  final phone = TextEditingController();
  String? error;
  bool checking = false;
  double? amount;

  static const people = [
    MizPerson(name: 'Jenny Wilson'),
    MizPerson(name: 'Amina Benali'),
    MizPerson(name: 'Karim Saidi'),
    MizPerson(name: 'Sara Ali'),
    MizPerson(name: 'Yacine Haired'),
  ];

  Future<void> _next() async {
    setState(() {
      checking = true;
      error = null;
    });
    await _wait(700);
    if (!mounted) return;
    final digits = phone.text.replaceAll(' ', '');
    setState(() {
      checking = false;
      error = digits.length < 10 ? 'Enter a 10-digit number.' : (digits.endsWith('01') ? 'This number does not exist.' : null);
    });
    if (error == null) MizToast.show(context, title: 'Recipient found', tone: MizToastTone.success);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: const MizAppBar(title: 'Send Money'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MizSegmentedTabs(
            style: MizSegmentedStyle.outlined,
            tabs: const [MizTab('Phone Number'), MizTab('Mizaniya ID'), MizTab('Contact')],
            index: tab,
            onChanged: (i) => setState(() => tab = i),
          ),
          const SizedBox(height: 16),
          MizSectionCard(
            padding: const EdgeInsets.all(12),
            children: [
              MizRecentRecipients(
                people: people,
                onSelected: (p) => MizToast.show(context, title: p.name),
              ),
              const SizedBox(height: 12),
              if (tab == 0)
                MizPhoneField(label: 'Recipient', controller: phone, errorText: error, onChanged: (_) => setState(() => error = null))
              else if (tab == 1)
                const MizTextField(label: 'Mizaniya ID', hint: 'e.g. 127432321', keyboardType: TextInputType.number)
              else
                for (final p in people.take(3))
                  MizContactTile(
                    person: MizPerson(name: p.name, phone: '05 55 •• •• 12'),
                    onTap: () {},
                  ),
              const SizedBox(height: 16),
              MizFieldLabel('Amount'),
              MizAmountSuggestions(selected: amount, onSelected: (v) => setState(() => amount = v)),
            ],
          ),
          const SizedBox(height: 24),
          MizButton(label: 'Next', size: MizButtonSize.lg, expand: true, loading: checking, onPressed: phone.text.isEmpty && tab == 0 ? null : _next),
          const SizedBox(height: 8),
          Text('Tip: a number ending in 01 shows the "does not exist" error.', style: context.miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
        ],
      ),
    );
  }
}

// ───────────────────────────── Cards ─────────────────────────────

class CardsScreenDemo extends StatefulWidget {
  const CardsScreenDemo({super.key, this.empty = false});
  final bool empty;
  @override
  State<CardsScreenDemo> createState() => _CardsScreenDemoState();
}

class _CardsScreenDemoState extends State<CardsScreenDemo> {
  late final cards = widget.empty
      ? <(String, String, String, MizCardState, List<Color>)>[]
      : [
          ('Algérie Poste', '2578', 'Wade Warren', MizCardState.active, MizCardVisual.blue),
          ('Algérie Poste', '2579', 'Lucy Smith', MizCardState.active, MizCardVisual.blue),
          ('BNA', '4410', 'Lucy Smith', MizCardState.active, MizCardVisual.purple),
          ('Algérie Poste', '2580', 'John Doe', MizCardState.expired, MizCardVisual.coral),
        ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: const MizAppBar(title: 'Cards'),
      body: cards.isEmpty
          ? Center(
              child: MizEmptyState(
                title: 'No cards yet',
                message: 'Add an Edahabia or CIB card to top up in one tap.',
                icon: Iconsax.card_copy,
                actionLabel: 'Add New Card',
                onAction: () {},
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                for (var i = 0; i < cards.length; i++) ...[
                  MizPaymentCardTile(
                    index: i,
                    bank: cards[i].$1,
                    last4: cards[i].$2,
                    holder: cards[i].$3,
                    state: cards[i].$4,
                    colors: cards[i].$5,
                    onDetails: () async {
                      final ok = await showMizConfirmDialog(
                        context,
                        title: 'Remove this card?',
                        message: 'Card ending ${cards[i].$2} will be removed.',
                        confirmLabel: 'Remove',
                        destructive: true,
                      );
                      if (ok == true) setState(() => cards.removeAt(i));
                    },
                  ),
                  const SizedBox(height: 12),
                ],
                const SizedBox(height: 12),
                Center(
                  child: MizButton(label: 'Add New Card', leadingIcon: Iconsax.card_add_copy, size: MizButtonSize.lg, onPressed: () {}),
                ),
              ],
            ),
    );
  }
}

// ───────────────────────────── Notifications ─────────────────────────────

class NotificationsScreenDemo extends StatefulWidget {
  const NotificationsScreenDemo({super.key, this.empty = false});
  final bool empty;
  @override
  State<NotificationsScreenDemo> createState() => _NotificationsScreenDemoState();
}

class _NotificationsScreenDemoState extends State<NotificationsScreenDemo> {
  int tab = 0;
  int filter = 0;
  late final items = widget.empty
      ? <({String t, String b, String? l, IconData i, bool u, String d})>[]
      : [
          (
            t: 'Bill Paid',
            b: 'Your electricity bill (Sonelgaz) of 3,450 DZD was paid successfully...',
            l: 'View more',
            i: Iconsax.receipt_2_copy,
            u: true,
            d: 'Today',
          ),
          (
            t: 'App Update Available',
            b: 'A new update is available with performance improvements...',
            l: 'Open link',
            i: Iconsax.refresh_copy,
            u: true,
            d: 'Today',
          ),
          (t: 'Request Received', b: 'You received a request of 5,000 DZD from Sara...', l: 'View receipt', i: Iconsax.money_recive_copy, u: false, d: 'Today'),
          (
            t: 'Monthly Statement Ready',
            b: 'Your October statement is available to download.',
            l: null,
            i: Iconsax.document_text_copy,
            u: false,
            d: 'Two days ago',
          ),
        ];

  @override
  Widget build(BuildContext context) {
    final unread = items.where((e) => e.u).length;
    final shown = items.where((e) => filter == 0 || (filter == 1 ? !e.u : e.u)).toList();
    final groups = <String, List<int>>{};
    for (final e in shown) {
      groups.putIfAbsent(e.d, () => []).add(items.indexOf(e));
    }
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizAppBar(
        title: 'Notifications',
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(44),
          child: MizUnderlineTabs(tabs: const [MizTab('Notifications'), MizTab('OTP History')], index: tab, onChanged: (i) => setState(() => tab = i)),
        ),
      ),
      body: tab == 1
          ? const Center(
              child: MizEmptyState(
                title: 'No codes yet',
                message: 'One-time codes you receive will be listed here for 24 hours.',
                icon: Iconsax.message_text_copy,
              ),
            )
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                MizNotificationToolbar(
                  filter: filter,
                  total: items.length,
                  onFilter: (i) => setState(() => filter = i),
                  onMarkAllRead: unread == 0
                      ? null
                      : () => setState(() {
                          for (var i = 0; i < items.length; i++) {
                            items[i] = (t: items[i].t, b: items[i].b, l: items[i].l, i: items[i].i, u: false, d: items[i].d);
                          }
                        }),
                ),
                const SizedBox(height: 12),
                if (shown.isEmpty)
                  const MizEmptyState(title: 'You’re all caught up', message: 'New notifications will appear here.', icon: Iconsax.notification_copy),
                for (final g in groups.entries) ...[
                  MizSectionCard(
                    title: g.key,
                    children: [
                      for (final i in g.value) ...[
                        MizNotificationTile(
                          index: i,
                          title: items[i].t,
                          body: items[i].b,
                          linkLabel: items[i].l,
                          onLink: () {},
                          icon: items[i].i,
                          unread: items[i].u,
                          time: '00:23',
                          onTap: () => setState(() => items[i] = (t: items[i].t, b: items[i].b, l: items[i].l, i: items[i].i, u: false, d: items[i].d)),
                        ),
                        const SizedBox(height: 4),
                      ],
                    ],
                  ),
                  const SizedBox(height: 12),
                ],
              ],
            ),
    );
  }
}

// ───────────────────────────── Marketplace ─────────────────────────────

// ---------------------------------------------------------------- Marketplace

typedef _Biller = ({String name, int cat, Color color, String? badge});

const _marketCats = [
  MizService(Iconsax.element_3_copy, 'All'),
  MizService(Iconsax.mobile_copy, 'Phone'),
  MizService(Iconsax.wifi_copy, 'Internet'),
  MizService(Iconsax.receipt_2_copy, 'Bills', badge: '2%'),
  MizService(Iconsax.truck_fast_copy, 'Delivery'),
  MizService(Iconsax.global_copy, 'eSIM', badge: 'New'),
  MizService(Iconsax.game_copy, 'Gaming'),
  MizService(Iconsax.monitor_copy, 'IPTV'),
  MizService(Iconsax.ticket_discount_copy, 'Subscriptions'),
  MizService(Iconsax.box_copy, 'Products'),
  MizService(Iconsax.gift_copy, 'Gift cards'),
];

const List<_Biller> _billers = [
  (name: 'Djezzy', cat: 1, color: Color(0xFFE30613), badge: null),
  (name: 'Mobilis', cat: 1, color: Color(0xFF00A651), badge: null),
  (name: 'Ooredoo', cat: 1, color: Color(0xFFED1C24), badge: null),
  (name: 'Idoom ADSL', cat: 2, color: Color(0xFF5B2A86), badge: null),
  (name: 'Idoom 4G LTE', cat: 2, color: Color(0xFF3B82F6), badge: null),
  (name: 'Sonelgaz', cat: 3, color: Color(0xFFF2A900), badge: '2%'),
  (name: 'SEAAL', cat: 3, color: Color(0xFF0077C8), badge: null),
  (name: 'ADE', cat: 3, color: Color(0xFF00A3E0), badge: null),
  (name: 'Yalidine', cat: 4, color: Color(0xFFD92D20), badge: null),
  (name: 'Zimou Express', cat: 4, color: Color(0xFF1F4E67), badge: null),
  (name: 'Global eSIM', cat: 5, color: Color(0xFF1F4E67), badge: 'New'),
  (name: 'PUBG', cat: 6, color: Color(0xFF1E293B), badge: null),
  (name: 'Free Fire', cat: 6, color: Color(0xFFF79009), badge: '5%'),
  (name: 'Steam', cat: 6, color: Color(0xFF171A21), badge: null),
  (name: 'Shahid', cat: 7, color: Color(0xFF16A34A), badge: null),
  (name: 'Amazon', cat: 10, color: Color(0xFF232F3E), badge: null),
];

String _catName(int i) => _marketCats[i].label;

void _openBiller(BuildContext context, _Biller b) => Navigator.of(context).push(
  MaterialPageRoute<void>(
    builder: (_) => BillScreenDemo(biller: b.name, color: b.color),
  ),
);

void _openCategory(BuildContext context, int cat) =>
    Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => MarketCategoryScreenDemo(initialCat: cat)));

void _openSearch(BuildContext context) => Navigator.of(context).push(
  PageRouteBuilder<void>(
    transitionDuration: const Duration(milliseconds: 280),
    pageBuilder: (_, _, _) => const MarketSearchScreenDemo(),
    transitionsBuilder: (_, a, _, child) => FadeTransition(opacity: a, child: child),
  ),
);

/// Marketplace entrance: collapsing title, search, promo hero, pay again, service grid and shelves.
class MarketplaceScreenDemo extends StatefulWidget {
  const MarketplaceScreenDemo({super.key, this.error = false, this.holdLoading = false});
  final bool error;

  /// Keeps the skeleton on screen (for the Loading use case).
  final bool holdLoading;
  @override
  State<MarketplaceScreenDemo> createState() => _MarketplaceScreenDemoState();
}

class _MarketplaceScreenDemoState extends State<MarketplaceScreenDemo> {
  late bool error = widget.error;
  late bool loading = !widget.error;

  @override
  void initState() {
    super.initState();
    if (!error && !widget.holdLoading) _load();
  }

  Future<void> _load() async {
    setState(() => loading = true);
    await _wait(1000);
    if (mounted) setState(() => loading = false);
  }

  void _more() => showModalBottomSheet<void>(
    context: context,
    showDragHandle: true,
    backgroundColor: MizColors.white,
    builder: (ctx) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 0, 16, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('All services', style: context.miz.text.h5),
            const SizedBox(height: 16),
            MizServiceGrid(
              items: _marketCats.sublist(1),
              onTap: (i) {
                Navigator.pop(ctx);
                _openCategory(context, i + 1);
              },
            ),
          ],
        ),
      ),
    ),
  );

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final grid = [..._marketCats.sublist(1, 6), _marketCats[6], _marketCats[10], const MizService(Iconsax.category_copy, 'More')];
    final gridIndex = [1, 2, 3, 4, 5, 6, 10, -1];
    Widget pad(Widget w) => Padding(padding: const EdgeInsets.symmetric(horizontal: 16), child: w);
    List<Widget> body;
    if (error) {
      body = [
        pad(
          MizEmptyState(
            tone: MizEmptyTone.error,
            title: 'Something went wrong',
            message: 'We could not load the marketplace. Check your connection and try again.',
            actionLabel: 'Try again',
            onAction: () {
              setState(() => error = false);
              _load();
            },
          ),
        ),
      ];
    } else if (loading) {
      body = [
        pad(const MizSkeleton(height: 150, radius: MizRadius.xl)),
        const SizedBox(height: 24),
        pad(const MizSkeleton(width: 120, height: 18)),
        const SizedBox(height: 12),
        pad(
          Row(
            children: [
              for (var i = 0; i < 2; i++) ...[const Expanded(child: MizSkeleton(height: 112, radius: MizRadius.lg)), if (i == 0) const SizedBox(width: 8)],
            ],
          ),
        ),
        const SizedBox(height: 24),
        pad(Wrap(spacing: 24, runSpacing: 16, children: [for (var i = 0; i < 8; i++) const MizSkeleton(width: 56, height: 56, radius: MizRadius.lg)])),
      ];
    } else {
      final popular = _billers.where((b) => ['Djezzy', 'Sonelgaz', 'PUBG', 'Mobilis', 'Idoom ADSL', 'Free Fire'].contains(b.name)).toList();
      List<Widget> shelf(int cat) => [
        for (final b in _billers.where((b) => b.cat == cat))
          MizShelfTile(name: b.name, color: b.color, caption: _catName(b.cat), badge: b.badge, onTap: () => _openBiller(context, b)),
      ];
      body = [
        Padding(
          padding: const EdgeInsetsDirectional.only(start: 16),
          child: const MizPromoCarousel(
            pages: [
              MizPromoSlide(title: 'Top up once, pay for everything', subtitle: 'Phone, internet, bills and games.'),
              MizPromoSlide(
                title: '2% cashback on Sonelgaz',
                subtitle: 'Pay your electricity bill this month.',
                icon: Iconsax.flash_1_copy,
                colors: [Color(0xFF2B6B3E), Color(0xFF3D9456)],
              ),
              MizPromoSlide(
                title: 'Travel with eSIM',
                subtitle: 'Data in 150+ countries, no SIM swap.',
                icon: Iconsax.global_copy,
                colors: [Color(0xFF5B2A86), Color(0xFF7C3AED)],
              ),
            ],
          ),
        ),
        const SizedBox(height: 24),
        pad(const MizSectionHeader(title: 'Pay again', subtitle: 'Your recent payments')),
        const SizedBox(height: 8),
        SizedBox(
          height: 128,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            children: [
              for (final (i, p) in [
                ('Djezzy', 1000.0, '0770 12 34 56', const Color(0xFFE30613)),
                ('Sonelgaz', 4320.0, 'Ref. 30 2214 8810', const Color(0xFFF2A900)),
                ('Idoom ADSL', 2000.0, '036 54 12 77', const Color(0xFF5B2A86)),
              ].indexed) ...[
                if (i > 0) const SizedBox(width: 8),
                MizPayAgainCard(
                  name: p.$1,
                  amount: p.$2,
                  detail: p.$3,
                  color: p.$4,
                  onTap: () => Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => BillScreenDemo(biller: p.$1, color: p.$4),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 24),
        pad(const MizSectionHeader(title: 'Services')),
        const SizedBox(height: 12),
        pad(MizServiceGrid(items: grid, onTap: (i) => gridIndex[i] < 0 ? _more() : _openCategory(context, gridIndex[i]))),
        const SizedBox(height: 24),
        MizShelf(
          title: 'Popular now',
          subtitle: 'What people pay most this week',
          onSeeAll: () => _openCategory(context, 0),
          children: [
            for (final b in popular) MizShelfTile(name: b.name, color: b.color, caption: _catName(b.cat), badge: b.badge, onTap: () => _openBiller(context, b)),
          ],
        ),
        const SizedBox(height: 20),
        MizShelf(title: 'Bills', onSeeAll: () => _openCategory(context, 3), children: shelf(3)),
        const SizedBox(height: 20),
        MizShelf(title: 'Gaming', onSeeAll: () => _openCategory(context, 6), children: shelf(6)),
        const SizedBox(height: 24),
      ];
    }
    return Scaffold(
      backgroundColor: MizColors.gray50,
      body: CustomScrollView(
        slivers: [
          SliverAppBar.medium(
            pinned: true,
            backgroundColor: MizColors.gray50,
            surfaceTintColor: Colors.transparent,
            automaticallyImplyLeading: false,
            title: Text('Marketplace', style: miz.text.h5.copyWith(color: MizColors.gray900)),
            actions: [
              MizNotificationBell(count: 2, onPressed: () {}),
              const SizedBox(width: 8),
            ],
            bottom: PreferredSize(
              preferredSize: const Size.fromHeight(60),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                child: MizSearchLauncher(onTap: () => _openSearch(context)),
              ),
            ),
          ),
          SliverList.list(children: body),
        ],
      ),
      bottomNavigationBar: _nav(1),
    );
  }
}

/// Category page reached from the service grid or "See all": chips plus the biller grid.
class MarketCategoryScreenDemo extends StatefulWidget {
  const MarketCategoryScreenDemo({super.key, this.initialCat = 0});
  final int initialCat;
  @override
  State<MarketCategoryScreenDemo> createState() => _MarketCategoryScreenDemoState();
}

class _MarketCategoryScreenDemoState extends State<MarketCategoryScreenDemo> {
  late int cat = widget.initialCat;

  @override
  Widget build(BuildContext context) {
    final list = _billers.where((b) => cat == 0 || b.cat == cat).toList();
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizAppBar(title: cat == 0 ? 'All services' : _catName(cat)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MizCategoryStrip(items: [for (final c in _marketCats) (c.icon, c.label)], index: cat, onChanged: (i) => setState(() => cat = i)),
          const SizedBox(height: 16),
          if (list.isEmpty)
            const MizEmptyState(title: 'Coming soon', message: 'New services are added every month.', icon: Iconsax.box_copy)
          else
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 3,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              children: [
                for (var i = 0; i < list.length; i++)
                  MizBillerTile(index: i, name: list[i].name, color: list[i].color, badge: list[i].badge, onTap: () => _openBiller(context, list[i])),
              ],
            ),
        ],
      ),
    );
  }
}

/// Full-screen search: recent searches, suggestions, highlighted results and no-results state.
class MarketSearchScreenDemo extends StatefulWidget {
  const MarketSearchScreenDemo({super.key, this.initialQuery = ''});
  final String initialQuery;
  @override
  State<MarketSearchScreenDemo> createState() => _MarketSearchScreenDemoState();
}

class _MarketSearchScreenDemoState extends State<MarketSearchScreenDemo> {
  late final ctrl = TextEditingController(text: widget.initialQuery);
  final recent = ['Sonelgaz', 'Djezzy 1000', 'PUBG UC'];

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final q = ctrl.text.trim();
    final results = q.isEmpty
        ? <_Biller>[]
        : _billers.where((b) => b.name.toLowerCase().contains(q.toLowerCase()) || _catName(b.cat).toLowerCase().contains(q.toLowerCase())).toList();
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: AppBar(
        backgroundColor: MizColors.gray50,
        surfaceTintColor: Colors.transparent,
        leading: const MizBackButton(),
        titleSpacing: 0,
        title: Padding(
          padding: const EdgeInsetsDirectional.only(end: 16),
          child: Hero(
            tag: 'miz-market-search',
            child: Material(
              type: MaterialType.transparency,
              child: TextField(
                controller: ctrl,
                autofocus: true,
                textInputAction: TextInputAction.search,
                onChanged: (_) => setState(() {}),
                style: miz.text.md,
                decoration: InputDecoration(
                  hintText: 'Search services',
                  isDense: true,
                  filled: true,
                  fillColor: MizColors.white,
                  prefixIcon: const Icon(Iconsax.search_normal_1_copy, size: 20, color: MizColors.gray500),
                  suffixIcon: q.isEmpty
                      ? null
                      : IconButton(
                          tooltip: 'Clear search',
                          onPressed: () => setState(ctrl.clear),
                          icon: const Icon(Iconsax.close_circle_copy, size: 20, color: MizColors.gray500),
                        ),
                  contentPadding: const EdgeInsets.symmetric(vertical: 12),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(MizRadius.md),
                    borderSide: const BorderSide(color: MizColors.gray200),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(MizRadius.md),
                    borderSide: const BorderSide(color: MizColors.gray200),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(MizRadius.md),
                    borderSide: const BorderSide(color: MizColors.primary600, width: 1.5),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
      body: q.isEmpty
          ? ListView(
              padding: const EdgeInsets.symmetric(vertical: 8),
              children: [
                if (recent.isNotEmpty) ...[
                  Padding(
                    padding: const EdgeInsets.fromLTRB(16, 0, 8, 0),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text('Recent searches', style: miz.text.lg.copyWith(fontWeight: FontWeight.w600)),
                        ),
                        TextButton(onPressed: () => setState(recent.clear), child: const Text('Clear')),
                      ],
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final r in recent)
                          MizRecentSearchChip(
                            label: r,
                            onTap: () => setState(() => ctrl.text = r.split(' ').first),
                            onRemove: () => setState(() => recent.remove(r)),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),
                ],
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: Text('Suggested', style: miz.text.lg.copyWith(fontWeight: FontWeight.w600)),
                ),
                const SizedBox(height: 4),
                for (final b in _billers.where((b) => ['Mobilis', 'Global eSIM', 'Yalidine', 'Free Fire'].contains(b.name)))
                  MizSearchResultTile(name: b.name, category: _catName(b.cat), color: b.color, onTap: () => _openBiller(context, b)),
              ],
            )
          : results.isEmpty
          ? Padding(
              padding: const EdgeInsets.all(16),
              child: MizEmptyState(
                title: 'No results for "$q"',
                message: 'Check the spelling or browse the categories.',
                icon: Iconsax.search_normal_1_copy,
                actionLabel: 'Browse categories',
                onAction: () => _openCategory(context, 0),
              ),
            )
          : ListView(
              padding: const EdgeInsets.symmetric(vertical: 8),
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 4),
                  child: Text('${results.length} result${results.length == 1 ? '' : 's'}', style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                ),
                for (final b in results)
                  MizSearchResultTile(name: b.name, category: _catName(b.cat), color: b.color, query: q, onTap: () => _openBiller(context, b)),
              ],
            ),
    );
  }
}

class BillScreenDemo extends StatefulWidget {
  const BillScreenDemo({super.key, this.biller = 'Sonelgaz', this.color = const Color(0xFFF2A900)});
  final String biller;
  final Color color;
  @override
  State<BillScreenDemo> createState() => _BillScreenDemoState();
}

class _BillScreenDemoState extends State<BillScreenDemo> {
  final invoice = TextEditingController();
  final amount = TextEditingController();
  bool loading = false;

  @override
  Widget build(BuildContext context) {
    final ready = invoice.text.length >= 6 && amount.text.isNotEmpty;
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizAppBar(title: widget.biller),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          MizBillerHeader(name: widget.biller, subtitle: 'Algerian Electricity and Gas Company', color: widget.color),
          const SizedBox(height: 12),
          MizSectionCard(
            padding: const EdgeInsets.all(12),
            children: [
              const MizFieldLabel('N° Facture', infoTooltip: 'The 11-digit number at the top of your bill.'),
              MizTextField(hint: 'Eg: 12345678901', controller: invoice, keyboardType: TextInputType.number, onChanged: (_) => setState(() {})),
              const SizedBox(height: 12),
              const MizFieldLabel('Amount', infoTooltip: 'Amount due on your bill, in DZD.'),
              MizTextField(hint: '2500.50', controller: amount, keyboardType: TextInputType.number, onChanged: (_) => setState(() {})),
              const SizedBox(height: 12),
              const MizFieldLabel('EBB Key', infoTooltip: 'Optional key printed under the barcode.'),
              const MizTextField(hint: 'Eg: 123', keyboardType: TextInputType.number),
            ],
          ),
          const SizedBox(height: 24),
          MizButton(
            label: 'Information Verification',
            size: MizButtonSize.lg,
            expand: true,
            loading: loading,
            onPressed: !ready
                ? null
                : () async {
                    setState(() => loading = true);
                    await _wait();
                    if (!context.mounted) return;
                    setState(() => loading = false);
                    showMizStatusSheet(
                      context,
                      status: MizStatus.success,
                      title: 'Bill found',
                      description: 'Invoice ${invoice.text} · ${amount.text} DZD',
                      primaryLabel: 'Pay now',
                    );
                  },
          ),
        ],
      ),
    );
  }
}

// ───────────────────────────── More / profile ─────────────────────────────

class MoreScreenDemo extends StatefulWidget {
  const MoreScreenDemo({super.key, this.kyc = MizKycStatus.approved});
  final MizKycStatus kyc;
  @override
  State<MoreScreenDemo> createState() => _MoreScreenDemoState();
}

class _MoreScreenDemoState extends State<MoreScreenDemo> {
  String lang = 'English';

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MizColors.gray50,
      body: SafeArea(
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            MizProfileHeader(name: 'Yacine_Haired', userId: '127432321', kyc: widget.kyc, onDetails: () {}),
            const SizedBox(height: 16),
            MizSettingsSection(
              title: 'Security & Privacy',
              children: [
                MizSettingsTile(icon: Iconsax.key_copy, title: 'PIN Reset', onTap: () {}),
                MizSettingsTile(icon: Iconsax.lock_1_copy, title: 'Password Reset', onTap: () {}),
              ],
            ),
            const SizedBox(height: 16),
            MizSettingsSection(
              title: 'App Settings',
              children: [
                MizSettingsTile(
                  icon: Iconsax.language_square_copy,
                  title: 'Language',
                  value: lang,
                  onTap: () async {
                    final v = await showMizBottomSheet<String>(
                      context,
                      builder: (c) => Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const MizSheetHeader(title: 'Change Language'),
                          for (final l in const ['English', 'Français', 'العربية'])
                            ListTile(
                              title: Text(l),
                              trailing: l == lang ? const Icon(Icons.check_rounded, color: MizColors.primary600) : null,
                              onTap: () => Navigator.pop(c, l),
                            ),
                        ],
                      ),
                    );
                    if (v != null) setState(() => lang = v);
                  },
                ),
                MizSettingsTile(
                  icon: Iconsax.card_copy,
                  title: 'Your Cards',
                  onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(builder: (_) => const CardsScreenDemo())),
                ),
              ],
            ),
            const SizedBox(height: 16),
            MizSettingsSection(
              title: 'Support & Communication',
              children: [
                MizSettingsTile(icon: Iconsax.message_question_copy, title: 'Help Center', onTap: () {}),
                MizSettingsTile(icon: Iconsax.document_text_copy, title: 'Terms and Conditions', onTap: () {}),
                MizSettingsTile(icon: Iconsax.shield_tick_copy, title: 'Privacy Policy', onTap: () {}),
              ],
            ),
            const SizedBox(height: 16),
            MizSettingsSection(
              children: [
                MizSettingsTile(
                  icon: Iconsax.logout_copy,
                  title: 'Logout',
                  destructive: true,
                  onTap: () => showMizConfirmDialog(
                    context,
                    title: 'Log out?',
                    message: 'You will need your PIN to sign in again.',
                    confirmLabel: 'Logout',
                    destructive: true,
                    icon: Iconsax.logout_copy,
                  ),
                ),
              ],
            ),
            const MizAppVersion(version: '1.0.3'),
          ],
        ),
      ),
      bottomNavigationBar: _nav(4),
    );
  }
}

// ───────────────────────────── Sign up ─────────────────────────────

class SignUpScreenDemo extends StatefulWidget {
  const SignUpScreenDemo({super.key, this.step = 1});
  final int step;
  @override
  State<SignUpScreenDemo> createState() => _SignUpScreenDemoState();
}

class _SignUpScreenDemoState extends State<SignUpScreenDemo> {
  late int step = widget.step;
  final phone = TextEditingController();
  bool agreed = false;
  String password = '';
  String confirm = '';
  MizOtpStatus otp = MizOtpStatus.idle;

  @override
  Widget build(BuildContext context) {
    final body = switch (step) {
      1 => [
        const MizAuthHeader(
          icon: Iconsax.mobile_copy,
          title: 'Phone Number',
          description: 'Please enter your valid phone number. We will send you 6-digit code to verify the account.',
        ),
        const SizedBox(height: 24),
        MizPhoneField(label: 'Phone Number', controller: phone, onChanged: (_) => setState(() {})),
        const SizedBox(height: 16),
        MizConsentCheckbox(
          value: agreed,
          onChanged: (v) => setState(() => agreed = v),
          links: [('privacy policies', () {}), ('our terms and conditions', () {})],
        ),
      ],
      2 => [
        MizAuthHeader(
          icon: Iconsax.sms_copy,
          title: 'Verify the email!',
          description: 'Enter 6-digit code we have sent to',
          trailing: Row(
            children: [
              Text('email@example.com', style: context.miz.text.md.copyWith(color: MizColors.primary600)),
              IconButton(tooltip: 'Edit email', onPressed: () => setState(() => step = 1), icon: const Icon(Iconsax.edit_2_copy, size: 16)),
            ],
          ),
        ),
        const SizedBox(height: 24),
        MizOtpField(
          status: otp,
          errorText: otp == MizOtpStatus.error ? 'Wrong code. 2 tries left.' : null,
          onCompleted: (c) => setState(() => otp = c == '000000' ? MizOtpStatus.error : MizOtpStatus.success),
        ),
        const SizedBox(height: 16),
        Center(child: MizResendCode(onResend: () {}, seconds: 48)),
      ],
      _ => [
        const MizAuthHeader(icon: Iconsax.lock_1_copy, title: 'Create password', description: 'You will use it to sign in on a new phone.'),
        const SizedBox(height: 24),
        MizTextField(label: 'Password', hint: 'Password', obscure: true, leadingIcon: Iconsax.lock_1_copy, onChanged: (v) => setState(() => password = v)),
        const SizedBox(height: 8),
        MizPasswordRules(password: password),
        const SizedBox(height: 16),
        MizTextField(
          label: 'Confirm Password',
          hint: 'Confirm Password',
          obscure: true,
          leadingIcon: Iconsax.lock_1_copy,
          errorText: confirm.isNotEmpty && confirm != password ? 'Passwords do not match.' : null,
          onChanged: (v) => setState(() => confirm = v),
        ),
      ],
    };
    final canGo = switch (step) {
      1 => phone.text.replaceAll(' ', '').length == 10 && agreed,
      2 => otp == MizOtpStatus.success,
      _ => MizPasswordRules.allPass(password) && confirm == password,
    };
    return Scaffold(
      backgroundColor: MizColors.white,
      appBar: MizStepAppBar(step: step, total: 3, onBack: step > 1 ? () => setState(() => step--) : null),
      body: ListView(padding: const EdgeInsets.all(16), children: body),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: MizButton(
            label: step == 1 ? 'Send Code' : (step == 2 ? 'Continue' : 'Sign up'),
            size: MizButtonSize.lg,
            expand: true,
            onPressed: canGo ? () => setState(() => step = step < 3 ? step + 1 : 3) : null,
          ),
        ),
      ),
    );
  }
}

// ───────────────────────────── KYC ─────────────────────────────

class KycScreenDemo extends StatefulWidget {
  const KycScreenDemo({super.key});
  @override
  State<KycScreenDemo> createState() => _KycScreenDemoState();
}

class _KycScreenDemoState extends State<KycScreenDemo> {
  String doc = 'id';
  String? gender;
  final states = {MizDocumentKind.idFront: MizCaptureState.empty, MizDocumentKind.idBack: MizCaptureState.empty};
  DateTime? birth;

  Future<void> _capture(MizDocumentKind k) async {
    setState(() => states[k] = MizCaptureState.uploading);
    await _wait(1200);
    // The back side "fails" the first time to show the error state.
    if (!mounted) return;
    setState(() => states[k] = k == MizDocumentKind.idBack && states[k] != MizCaptureState.error ? MizCaptureState.error : MizCaptureState.captured);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: MizColors.white,
      appBar: const MizStepAppBar(step: 2, total: 4),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const MizAuthHeader(title: 'Upload Your ID Card', description: 'We need both sides of a valid document to verify your identity.'),
          const SizedBox(height: 16),
          MizChoiceGroup<String>(
            value: doc,
            onChanged: (v) => setState(() => doc = v),
            options: const [
              MizOption('id', 'ID card', icon: Iconsax.card_copy),
              MizOption('passport', 'Passport', icon: Iconsax.book_copy),
            ],
          ),
          const SizedBox(height: 16),
          if (doc == 'id') ...[
            for (final k in [MizDocumentKind.idFront, MizDocumentKind.idBack]) ...[
              MizDocumentCapture(kind: k, state: states[k]!, onCapture: () => _capture(k), onDelete: () => setState(() => states[k] = MizCaptureState.empty)),
              const SizedBox(height: 12),
            ],
          ] else
            MizDocumentCapture(kind: MizDocumentKind.passport, onCapture: () {}),
          const SizedBox(height: 8),
          const MizCaptureTips(),
          const SizedBox(height: 8),
          MizFieldLabel('Gender'),
          MizChoiceGroup<String>(
            value: gender,
            onChanged: (v) => setState(() => gender = v),
            options: const [
              MizOption('m', 'Male', icon: Iconsax.man_copy),
              MizOption('f', 'Female', icon: Iconsax.woman_copy),
            ],
          ),
          const SizedBox(height: 16),
          MizDateField(label: 'Date of birth', value: birth, onChanged: (d) => setState(() => birth = d)),
          const SizedBox(height: 24),
          MizButton(
            label: 'Continue',
            size: MizButtonSize.lg,
            expand: true,
            onPressed: states.values.every((s) => s == MizCaptureState.captured) && gender != null ? () {} : null,
          ),
        ],
      ),
    );
  }
}

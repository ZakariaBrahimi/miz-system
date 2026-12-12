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

class MarketplaceScreenDemo extends StatefulWidget {
  const MarketplaceScreenDemo({super.key, this.error = false});
  final bool error;
  @override
  State<MarketplaceScreenDemo> createState() => _MarketplaceScreenDemoState();
}

class _MarketplaceScreenDemoState extends State<MarketplaceScreenDemo> {
  int cat = 0;
  String q = '';
  bool loading = true;
  late bool error = widget.error;

  static const cats = [
    (Iconsax.element_3_copy, 'All'),
    (Iconsax.mobile_copy, 'Phone'),
    (Iconsax.wifi_copy, 'ADSL/4G'),
    (Iconsax.receipt_2_copy, 'Bills'),
    (Iconsax.game_copy, 'Games'),
    (Iconsax.global_copy, 'eSIM'),
  ];
  static const billers = [
    ('Djezzy', 1, Color(0xFFE30613)),
    ('Mobilis', 1, Color(0xFF00A651)),
    ('Ooredoo', 1, Color(0xFFED1C24)),
    ('Idoom', 2, Color(0xFF5B2A86)),
    ('Sonelgaz', 3, Color(0xFFF2A900)),
    ('SEAAL', 3, Color(0xFF0077C8)),
    ('ADE', 3, Color(0xFF00A3E0)),
    ('PUBG', 4, Color(0xFF1E293B)),
    ('Free Fire', 4, Color(0xFFF79009)),
    ('Global eSIM', 5, Color(0xFF1F4E67)),
  ];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => loading = true);
    await _wait(1000);
    if (mounted) setState(() => loading = false);
  }

  @override
  Widget build(BuildContext context) {
    final list = billers.where((b) => (cat == 0 || b.$2 == cat) && b.$1.toLowerCase().contains(q.toLowerCase())).toList();
    return Scaffold(
      backgroundColor: MizColors.gray50,
      appBar: MizBrandAppBar(backgroundColor: MizColors.gray50, onNotifications: () {}),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Marketplace', style: context.miz.text.h5),
          const SizedBox(height: 12),
          MizSearchBar(hint: 'Search services', onChanged: (v) => setState(() => q = v)),
          const SizedBox(height: 12),
          MizCategoryStrip(items: cats, index: cat, onChanged: (i) => setState(() => cat = i)),
          const SizedBox(height: 16),
          if (error)
            MizEmptyState(
              tone: MizEmptyTone.error,
              title: 'Something went wrong',
              message: 'We could not load the services.',
              actionLabel: 'Try again',
              onAction: () {
                setState(() => error = false);
                _load();
              },
            )
          else if (loading)
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 3,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              children: List.generate(6, (_) => const MizSkeleton(height: 100, radius: MizRadius.lg)),
            )
          else if (list.isEmpty)
            const MizEmptyState(title: 'No services found', icon: Iconsax.search_normal_1_copy)
          else
            GridView.count(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisCount: 3,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              children: [
                for (var i = 0; i < list.length; i++)
                  MizBillerTile(
                    index: i,
                    name: list[i].$1,
                    color: list[i].$3,
                    badge: list[i].$1 == 'Sonelgaz' ? '2%' : null,
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => BillScreenDemo(biller: list[i].$1, color: list[i].$3),
                      ),
                    ),
                  ),
              ],
            ),
        ],
      ),
      bottomNavigationBar: _nav(1),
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

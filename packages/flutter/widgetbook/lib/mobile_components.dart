// Widgetbook entries for the mobile app components (folder "App components") and screens.
// Paths become docs preview ids: app-components/<component>/<use-case>.
import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';
import 'package:miz_design/miz_design.dart';
import 'package:widgetbook/widgetbook.dart';

import 'screens.dart';

Widget _box(Widget child, {Color bg = MizColors.gray50}) => ColoredBox(
  color: bg,
  child: Center(
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 393), child: child),
    ),
  ),
);

WidgetbookUseCase _uc(String name, Widget Function(BuildContext) b) => WidgetbookUseCase(name: name, builder: b);

WidgetbookComponent _c(String name, List<WidgetbookUseCase> useCases) => WidgetbookComponent(name: name, useCases: useCases);

final appScreens = <WidgetbookComponent>[
  _c('Home (new)', [_uc('KYC required', (_) => const HomeScreenDemo()), _uc('Verified', (_) => const HomeScreenDemo(kycDone: true))]),
  _c('Activity', [
    _uc('Transactions', (_) => const ActivityScreenDemo()),
    _uc('Requests', (_) => const ActivityScreenDemo(initialTab: 1)),
    _uc('My requests', (_) => const MyRequestsScreenDemo()),
  ]),
  _c('Send money', [_uc('Phone number', (_) => const SendMoneyScreenDemo())]),
  _c('Cards', [_uc('List', (_) => const CardsScreenDemo()), _uc('No cards', (_) => const CardsScreenDemo(empty: true))]),
  _c('Notifications', [_uc('List', (_) => const NotificationsScreenDemo()), _uc('Empty', (_) => const NotificationsScreenDemo(empty: true))]),
  _c('Marketplace', [
    _uc('Services', (_) => const MarketplaceScreenDemo()),
    _uc('Loading', (_) => const MarketplaceScreenDemo(holdLoading: true)),
    _uc('Error', (_) => const MarketplaceScreenDemo(error: true)),
    _uc('Search', (_) => const MarketSearchScreenDemo()),
    _uc('Search results', (_) => const MarketSearchScreenDemo(initialQuery: 'so')),
    _uc('No results', (_) => const MarketSearchScreenDemo(initialQuery: 'pizza')),
    _uc('Category', (_) => const MarketCategoryScreenDemo(initialCat: 3)),
  ]),
  _c('Bill payment', [_uc('Sonelgaz', (_) => const BillScreenDemo())]),
  _c('More', [
    _uc('Approved', (_) => const MoreScreenDemo()),
    _uc('Pending KYC', (_) => const MoreScreenDemo(kyc: MizKycStatus.pending)),
    _uc('Rejected KYC', (_) => const MoreScreenDemo(kyc: MizKycStatus.rejected)),
  ]),
  _c('Sign up', [
    _uc('Phone number', (_) => const SignUpScreenDemo()),
    _uc('Verify code', (_) => const SignUpScreenDemo(step: 2)),
    _uc('Password', (_) => const SignUpScreenDemo(step: 3)),
  ]),
  _c('KYC', [_uc('Upload ID card', (_) => const KycScreenDemo())]),
];

final appComponents = <WidgetbookComponent>[
  _c('App bar', [
    _uc(
      'Variants',
      (_) => Column(
        children: [
          MizBrandAppBar(notificationCount: 3, onNotifications: () {}),
          const SizedBox(height: 12),
          MizAppBar(title: 'Send Money', onBack: () {}),
          const SizedBox(height: 12),
          MizStepAppBar(step: 2, total: 3, onBack: () {}),
        ],
      ),
    ),
  ]),
  _c('Logo', [
    _uc(
      'Sizes',
      (_) => _box(
        const Wrap(
          spacing: 24,
          runSpacing: 24,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [MizLogo(height: 24), MizLogo(), MizLogo(height: 48), MizLogo(showText: false)],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Notification bell', [_uc('States', (_) => _box(const _BellDemo(), bg: MizColors.white))]),
  _c('Step ring', [_uc('Progress', (_) => _box(const _StepRingDemo(), bg: MizColors.white))]),
  _c('Tabs', [
    _uc('Segmented', (_) => _box(const _TabsDemo())),
    _uc('Underline', (_) => _box(const _UnderlineDemo(), bg: MizColors.white)),
    _uc('Filter chips', (_) => _box(const _ChipsDemo())),
  ]),
  _c('Search bar', [_uc('With filter', (_) => _box(MizSearchBar(onFilter: () {}, activeFilters: 1)))]),
  _c('Section card', [
    _uc(
      'Default',
      (_) => _box(
        Column(
          children: [
            MizShortcutBar(label: 'My Requests', onTap: () {}),
            const SizedBox(height: 12),
            const MizSectionCard(title: 'Today', children: [MizListSkeleton(rows: 2)]),
            const SizedBox(height: 12),
            const MizSectionCard(children: [MizListSkeleton(kind: MizSkeletonKind.request, rows: 1)]),
          ],
        ),
      ),
    ),
  ]),
  _c('Activity tile', [
    _uc(
      'Variants',
      (_) => _box(
        const MizSectionCard(
          title: 'Today',
          children: [
            MizActivityTile(title: 'Yacine Haired', type: 'Send', amount: 200, time: '11:00:00', icon: Iconsax.send_2_copy),
            MizActivityTile(title: 'Yacine Haired', type: 'Received', amount: 200, time: '11:00:00', incoming: true),
            MizActivityTile(
              title: 'BNA Bank',
              type: 'Top-Up',
              amount: 200,
              time: '11:00:00',
              incoming: true,
              status: MizActivityStatus.success,
              leading: MizBrandMark(name: 'BNA Bank', color: Color(0xFF3D9456), circle: true),
            ),
            MizActivityTile(
              title: '05 578 37 20',
              type: 'Mobile top-up',
              amount: 200,
              time: '11:00:00',
              status: MizActivityStatus.failed,
              leading: MizBrandMark(name: 'Ooredoo', color: Color(0xFFE30613), circle: true),
            ),
          ],
        ),
      ),
    ),
  ]),
  _c('Request card', [
    _uc(
      'Received and sent',
      (_) => _box(
        Column(
          children: [
            MizRequestCard(name: 'Yacine Haired', userId: '2945878', amount: 10020, time: '11:00:00', onApprove: () {}, onReject: () {}),
            const SizedBox(height: 12),
            MizRequestCard(
              name: 'Bessie Cooper',
              userId: '2945878',
              amount: 10020,
              time: '11:00:00',
              direction: MizRequestDirection.sent,
              onEdit: () {},
              onCancel: () {},
            ),
          ],
        ),
      ),
    ),
  ]),
  _c('Slide to confirm', [_uc('Default', (_) => _box(const _SlideDemo(), bg: MizColors.white))]),
  _c('Request sheets', [_uc('Approve, fingerprint, filter', (_) => _box(const _SheetsDemo()))]),
  _c('Avatar', [
    _uc(
      'Variants',
      (_) => _box(
        Column(
          children: [
            const Wrap(
              spacing: 12,
              children: [
                MizAvatar(name: 'Yacine Haired'),
                MizAvatar(name: 'Sara Ali', size: 48, statusColor: MizColors.success500),
                MizAvatar(icon: Iconsax.user_copy),
                MizBrandMark(name: 'Djezzy', color: Color(0xFFE30613)),
                MizBrandMark(name: 'Sonelgaz', color: Color(0xFFF2A900)),
              ],
            ),
            const SizedBox(height: 16),
            MizRecentRecipients(
              people: const [
                MizPerson(name: 'Jenny Wilson'),
                MizPerson(name: 'Amina Benali'),
                MizPerson(name: 'Karim Saidi'),
                MizPerson(name: 'Sara Ali'),
              ],
              onSelected: (_) {},
            ),
            const MizContactTile(
              person: MizPerson(name: 'Jenny Wilson', phone: '05 55 •• •• 12'),
            ),
          ],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Phone field', [
    _uc(
      'States',
      (_) => _box(
        const Column(
          children: [
            MizPhoneField(label: 'Phone Number'),
            SizedBox(height: 16),
            MizPhoneField(label: 'Recipient', errorText: 'This number does not exist.'),
          ],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Password rules', [_uc('Live', (_) => _box(const _PasswordDemo(), bg: MizColors.white))]),
  _c('Form fields', [_uc('Date, select, choice, consent, copy', (_) => _box(const _FormsDemo(), bg: MizColors.white))]),
  _c('Alert banner', [
    _uc(
      'Tones',
      (_) => _box(
        Column(
          children: [
            MizAlertBanner(title: 'One Last Step!', message: "Unlock all Mizaniya Pay's features.", actionLabel: 'Continue', onAction: () {}),
            const SizedBox(height: 8),
            const MizAlertBanner(title: 'Card expires soon', message: 'Update it before 08/26.', tone: MizBannerTone.warning),
            const SizedBox(height: 8),
            const MizAlertBanner(title: 'Profile verified', tone: MizBannerTone.success),
            const SizedBox(height: 8),
            MizAlertBanner(title: 'New: pay bills', message: 'Sonelgaz, SEAAL, ADE and more.', tone: MizBannerTone.info, onClose: () {}),
          ],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Promo carousel', [
    _uc(
      'Default',
      (_) => _box(
        const MizPromoCarousel(
          title: 'News and offers',
          pages: [
            MizPromoSlide(title: 'Enjoy 10% Cash Back', subtitle: 'On your first marketplace payment.'),
            MizPromoSlide(title: 'Pay bills in seconds', subtitle: 'Electricity, water and internet.', colors: [Color(0xFF2B6B3E), Color(0xFF3D9456)]),
          ],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Amount suggestions', [_uc('Default', (_) => _box(const _SuggestDemo(), bg: MizColors.white))]),
  _c('Floating action button', [_uc('Default', (_) => _box(MizFab(onPressed: () {})))]),
  _c('Payment card tile', [
    _uc(
      'Active and expired',
      (_) => _box(
        Column(
          children: [
            MizPaymentCardTile(bank: 'Algérie Poste', last4: '2578', holder: 'Wade Warren', onDetails: () {}),
            const SizedBox(height: 12),
            MizPaymentCardTile(bank: 'BNA', last4: '4410', holder: 'Lucy Smith', colors: MizCardVisual.purple, onDetails: () {}),
            const SizedBox(height: 12),
            MizPaymentCardTile(
              bank: 'Algérie Poste',
              last4: '2580',
              holder: 'John Doe',
              state: MizCardState.expired,
              colors: MizCardVisual.coral,
              onDetails: () {},
            ),
          ],
        ),
      ),
    ),
  ]),
  _c('Notification tile', [
    _uc(
      'Read and unread',
      (_) => _box(
        Column(
          children: [
            MizNotificationToolbar(filter: 0, total: 12, onFilter: (_) {}, onMarkAllRead: () {}),
            const SizedBox(height: 12),
            MizNotificationTile(
              title: 'Bill Paid',
              body: 'Your electricity bill (Sonelgaz) of 3,450 DZD was paid successfully...',
              linkLabel: 'View more',
              onLink: () {},
              icon: Iconsax.receipt_2_copy,
              time: '00:23',
              unread: true,
            ),
            const SizedBox(height: 4),
            const MizNotificationTile(
              title: 'Monthly Statement Ready',
              body: 'Your October statement is available to download.',
              icon: Iconsax.document_text_copy,
              time: '00:23',
            ),
          ],
        ),
      ),
    ),
  ]),
  _c('Marketplace tiles', [_uc('Categories, billers, offers', (_) => _box(const _MarketDemo()))]),
  _c('Marketplace entrance', [_uc('Grid, pay again, shelf', (_) => _box(const _EntranceDemo()))]),
  _c('Settings', [
    _uc(
      'Profile and rows',
      (_) => _box(
        Column(
          children: [
            const MizProfileHeader(name: 'Yacine_Haired', userId: '127432321', kyc: MizKycStatus.approved),
            const SizedBox(height: 12),
            MizSettingsSection(
              title: 'Security & Privacy',
              children: [
                MizSettingsTile(icon: Iconsax.key_copy, title: 'PIN Reset', onTap: () {}),
                MizSettingsTile(icon: Iconsax.language_square_copy, title: 'Language', value: 'English', onTap: () {}),
                MizSettingsTile(
                  icon: Iconsax.notification_copy,
                  title: 'Notifications',
                  trailing: Switch(value: true, onChanged: (_) {}),
                ),
                MizSettingsTile(icon: Iconsax.logout_copy, title: 'Logout', destructive: true, onTap: () {}),
              ],
            ),
            const MizAppVersion(version: '1.0.3'),
            const Wrap(
              spacing: 8,
              children: [
                MizKycBadge(status: MizKycStatus.approved),
                MizKycBadge(status: MizKycStatus.pending),
                MizKycBadge(status: MizKycStatus.rejected),
                MizKycBadge(status: MizKycStatus.none),
              ],
            ),
          ],
        ),
      ),
    ),
  ]),
  _c('Document capture', [
    _uc(
      'States',
      (_) => _box(
        Column(
          children: [
            MizDocumentCapture(kind: MizDocumentKind.idFront, onCapture: () {}),
            const SizedBox(height: 12),
            const MizDocumentCapture(kind: MizDocumentKind.idBack, state: MizCaptureState.uploading, progress: 0.6),
            const SizedBox(height: 12),
            const MizDocumentCapture(kind: MizDocumentKind.idBack, state: MizCaptureState.error),
            const SizedBox(height: 12),
            const SizedBox(width: 160, child: MizDocumentCapture(kind: MizDocumentKind.selfie)),
          ],
        ),
        bg: MizColors.white,
      ),
    ),
  ]),
  _c('Empty state', [
    _uc(
      'Empty',
      (_) => _box(
        MizEmptyState(
          title: 'No cards yet',
          message: 'Add a card to top up in one tap.',
          icon: Iconsax.card_copy,
          actionLabel: 'Add New Card',
          onAction: () {},
        ),
      ),
    ),
    _uc(
      'Error',
      (_) => _box(
        MizEmptyState(
          tone: MizEmptyTone.error,
          title: 'Something went wrong',
          message: 'We could not load the services.',
          actionLabel: 'Try again',
          onAction: () {},
        ),
      ),
    ),
  ]),
  _c('Confirm dialog', [
    _uc(
      'Destructive',
      (_) => _box(
        Builder(
          builder: (context) => MizButton(
            label: 'Log out',
            variant: MizButtonVariant.destructive,
            onPressed: () => showMizConfirmDialog(
              context,
              title: 'Log out?',
              message: 'You will need your PIN to sign in again.',
              confirmLabel: 'Logout',
              destructive: true,
            ),
          ),
        ),
      ),
    ),
  ]),
];

class _BellDemo extends StatefulWidget {
  const _BellDemo();
  @override
  State<_BellDemo> createState() => _BellDemoState();
}

class _BellDemoState extends State<_BellDemo> {
  int n = 0;
  @override
  Widget build(BuildContext context) => Row(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      MizNotificationBell(count: n, onPressed: () => setState(() => n = 0)),
      const SizedBox(width: 16),
      MizButton(label: 'New notification', size: MizButtonSize.sm, onPressed: () => setState(() => n++)),
    ],
  );
}

class _StepRingDemo extends StatefulWidget {
  const _StepRingDemo();
  @override
  State<_StepRingDemo> createState() => _StepRingDemoState();
}

class _StepRingDemoState extends State<_StepRingDemo> {
  int s = 1;
  @override
  Widget build(BuildContext context) => Row(
    mainAxisAlignment: MainAxisAlignment.center,
    children: [
      MizStepRing(value: s / 3, size: 40),
      const SizedBox(width: 16),
      Text('Step $s/3'),
      const SizedBox(width: 16),
      MizButton(label: 'Next step', size: MizButtonSize.sm, onPressed: () => setState(() => s = s % 3 + 1)),
    ],
  );
}

class _TabsDemo extends StatefulWidget {
  const _TabsDemo();
  @override
  State<_TabsDemo> createState() => _TabsDemoState();
}

class _TabsDemoState extends State<_TabsDemo> {
  int a = 0, b = 0, c = 0;
  @override
  Widget build(BuildContext context) => Column(
    children: [
      MizSegmentedTabs(tabs: const [MizTab('Transactions'), MizTab('Requests', count: 3)], index: a, onChanged: (i) => setState(() => a = i)),
      const SizedBox(height: 16),
      MizSegmentedTabs(
        style: MizSegmentedStyle.outlined,
        tabs: const [MizTab('Phone Number'), MizTab('Mizaniya ID'), MizTab('Contact')],
        index: b,
        onChanged: (i) => setState(() => b = i),
      ),
      const SizedBox(height: 16),
      MizSegmentedTabs(
        style: MizSegmentedStyle.outlined,
        tabs: const [MizTab('Pending'), MizTab('Rejected')],
        index: c,
        onChanged: (i) => setState(() => c = i),
      ),
    ],
  );
}

class _UnderlineDemo extends StatefulWidget {
  const _UnderlineDemo();
  @override
  State<_UnderlineDemo> createState() => _UnderlineDemoState();
}

class _UnderlineDemoState extends State<_UnderlineDemo> {
  int i = 0;
  @override
  Widget build(BuildContext context) =>
      MizUnderlineTabs(tabs: const [MizTab('Notification'), MizTab('OTP History')], index: i, onChanged: (v) => setState(() => i = v));
}

class _ChipsDemo extends StatefulWidget {
  const _ChipsDemo();
  @override
  State<_ChipsDemo> createState() => _ChipsDemoState();
}

class _ChipsDemoState extends State<_ChipsDemo> {
  int i = 2;
  @override
  Widget build(BuildContext context) => MizFilterChips(
    chips: const [MizTab('Received Money'), MizTab('Reward'), MizTab('Top-Up'), MizTab('V-TPE'), MizTab('Cashback')],
    index: i,
    onChanged: (v) => setState(() => i = v),
  );
}

class _SlideDemo extends StatefulWidget {
  const _SlideDemo();
  @override
  State<_SlideDemo> createState() => _SlideDemoState();
}

class _SlideDemoState extends State<_SlideDemo> {
  int k = 0;
  @override
  Widget build(BuildContext context) => Column(
    children: [
      MizSlideToConfirm(key: ValueKey(k), onConfirmed: () => Future<void>.delayed(const Duration(milliseconds: 900))),
      const SizedBox(height: 12),
      const MizSlideToConfirm(enabled: false, onConfirmed: _noop),
      const SizedBox(height: 12),
      TextButton(onPressed: () => setState(() => k++), child: const Text('Reset')),
    ],
  );
}

Future<void> _noop() async {}

class _SheetsDemo extends StatelessWidget {
  const _SheetsDemo();
  @override
  Widget build(BuildContext context) => Column(
    children: [
      MizButton(
        label: 'Approve request',
        expand: true,
        onPressed: () => showMizApproveRequestSheet(
          context,
          balance: 13000,
          request: const MizMoneyRequest(name: 'Ralph Edwards', userId: '2945878', amount: 100, purpose: 'Coffee', dateTime: '12/12/2025 at 08:08:08', fee: 50),
          onConfirm: () => Future<void>.delayed(const Duration(milliseconds: 800)),
        ),
      ),
      const SizedBox(height: 12),
      MizButton(label: 'Fingerprint confirmation', variant: MizButtonVariant.secondary, expand: true, onPressed: () => showMizBiometricPrompt(context)),
      const SizedBox(height: 12),
      MizButton(
        label: 'Filter',
        variant: MizButtonVariant.secondary,
        leadingIcon: Iconsax.setting_4_copy,
        expand: true,
        onPressed: () => showMizFilterSheet(context),
      ),
      const SizedBox(height: 24),
      const MizBiometricPrompt(error: 'Not recognised, try again'),
    ],
  );
}

class _PasswordDemo extends StatefulWidget {
  const _PasswordDemo();
  @override
  State<_PasswordDemo> createState() => _PasswordDemoState();
}

class _PasswordDemoState extends State<_PasswordDemo> {
  String p = 'Mizan1';
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      MizTextField(label: 'Password', obscure: true, initialValue: p, leadingIcon: Iconsax.lock_1_copy, onChanged: (v) => setState(() => p = v)),
      const SizedBox(height: 8),
      MizPasswordRules(password: p),
    ],
  );
}

class _FormsDemo extends StatefulWidget {
  const _FormsDemo();
  @override
  State<_FormsDemo> createState() => _FormsDemoState();
}

class _FormsDemoState extends State<_FormsDemo> {
  DateTime? d = DateTime(2026, 6, 28);
  String? wilaya;
  String type = 'phone';
  bool ok = false;
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      MizDateField(label: 'Date of birth', value: d, onChanged: (v) => setState(() => d = v)),
      const SizedBox(height: 16),
      MizSelectField<String>(
        label: 'Wilaya',
        hint: 'Select your wilaya',
        value: wilaya,
        options: const [MizOption('16', '16 - Alger'), MizOption('31', '31 - Oran'), MizOption('25', '25 - Constantine')],
        onChanged: (v) => setState(() => wilaya = v),
      ),
      const SizedBox(height: 16),
      const MizFieldLabel('Recipient type'),
      MizChoiceGroup<String>(
        direction: Axis.vertical,
        value: type,
        onChanged: (v) => setState(() => type = v),
        options: const [
          MizOption('phone', 'Phone number', icon: Iconsax.mobile_copy),
          MizOption('id', 'Mizaniya ID', icon: Iconsax.user_copy),
          MizOption('email', 'Email', icon: Iconsax.sms_copy),
        ],
      ),
      const SizedBox(height: 16),
      MizConsentCheckbox(value: ok, onChanged: (v) => setState(() => ok = v), links: [('privacy policies', () {}), ('our terms and conditions', () {})]),
      const SizedBox(height: 16),
      const MizCopyField(label: 'My Mizaniya ID', value: '127432321'),
    ],
  );
}

class _SuggestDemo extends StatefulWidget {
  const _SuggestDemo();
  @override
  State<_SuggestDemo> createState() => _SuggestDemoState();
}

class _SuggestDemoState extends State<_SuggestDemo> {
  double? v = 1000;
  @override
  Widget build(BuildContext context) => MizAmountSuggestions(selected: v, onSelected: (x) => setState(() => v = x));
}

class _MarketDemo extends StatefulWidget {
  const _MarketDemo();
  @override
  State<_MarketDemo> createState() => _MarketDemoState();
}

class _MarketDemoState extends State<_MarketDemo> {
  int cat = 0;
  int offer = 1;
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      MizCategoryStrip(
        items: const [(Iconsax.element_3_copy, 'All'), (Iconsax.mobile_copy, 'Phone'), (Iconsax.wifi_copy, 'ADSL/4G'), (Iconsax.receipt_2_copy, 'Bills')],
        index: cat,
        onChanged: (i) => setState(() => cat = i),
      ),
      const SizedBox(height: 12),
      SizedBox(
        height: 110,
        child: Row(
          children: [
            Expanded(
              child: MizBillerTile(name: 'Djezzy', color: const Color(0xFFE30613), onTap: () {}),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: MizBillerTile(name: 'Sonelgaz', color: const Color(0xFFF2A900), badge: '2%', onTap: () {}),
            ),
            const SizedBox(width: 8),
            Expanded(
              child: MizBillerTile(name: 'PUBG', color: const Color(0xFF1E293B), onTap: () {}),
            ),
          ],
        ),
      ),
      const SizedBox(height: 12),
      const MizBillerHeader(name: 'Sonelgaz', subtitle: 'Algerian Electricity and Gas Company', color: Color(0xFFF2A900)),
      const SizedBox(height: 12),
      Row(
        children: [
          for (final (i, t, p) in [(0, '4G 10 GB', 1000.0), (1, '4G 30 GB', 2000.0)]) ...[
            if (i > 0) const SizedBox(width: 8),
            Expanded(
              child: MizProductCard(
                title: t,
                subtitle: '30 days',
                price: p,
                features: const ['Unlimited social', 'Night bonus'],
                tag: i == 1 ? 'Popular' : null,
                selected: offer == i,
                onTap: () => setState(() => offer = i),
              ),
            ),
          ],
        ],
      ),
    ],
  );
}

class _EntranceDemo extends StatelessWidget {
  const _EntranceDemo();

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.symmetric(vertical: 16),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: MizSearchLauncher(onTap: () {}),
        ),
        const SizedBox(height: 20),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: MizServiceGrid(
            onTap: (_) {},
            items: const [
              MizService(Iconsax.mobile_copy, 'Phone'),
              MizService(Iconsax.wifi_copy, 'Internet'),
              MizService(Iconsax.receipt_2_copy, 'Bills', badge: '2%'),
              MizService(Iconsax.truck_fast_copy, 'Delivery'),
              MizService(Iconsax.global_copy, 'eSIM', badge: 'New'),
              MizService(Iconsax.game_copy, 'Gaming'),
              MizService(Iconsax.gift_copy, 'Gift cards'),
              MizService(Iconsax.category_copy, 'More'),
            ],
          ),
        ),
        const SizedBox(height: 20),
        SizedBox(
          height: 128,
          child: ListView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 16),
            children: [
              MizPayAgainCard(name: 'Djezzy', amount: 1000, detail: '0770 12 34 56', color: const Color(0xFFE30613), onTap: () {}),
              const SizedBox(width: 8),
              MizPayAgainCard(name: 'Sonelgaz', amount: 4320, detail: 'Ref. 30 2214 8810', color: const Color(0xFFF2A900), onTap: () {}),
            ],
          ),
        ),
        const SizedBox(height: 20),
        MizShelf(
          title: 'Popular now',
          onSeeAll: () {},
          children: [
            MizShelfTile(name: 'Djezzy', caption: 'Phone', color: const Color(0xFFE30613), onTap: () {}),
            MizShelfTile(name: 'Sonelgaz', caption: 'Bills', badge: '2%', color: const Color(0xFFF2A900), onTap: () {}),
            MizShelfTile(name: 'PUBG', caption: 'Gaming', color: const Color(0xFF1E293B), onTap: () {}),
            MizShelfTile(name: 'Mobilis', caption: 'Phone', color: const Color(0xFF00A651), onTap: () {}),
          ],
        ),
        const SizedBox(height: 16),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              MizRecentSearchChip(label: 'Sonelgaz', onTap: () {}, onRemove: () {}),
              MizRecentSearchChip(label: 'PUBG UC', onTap: () {}, onRemove: () {}),
            ],
          ),
        ),
        MizSearchResultTile(name: 'Sonelgaz', category: 'Bills', query: 'son', color: const Color(0xFFF2A900), onTap: () {}),
      ],
    );
  }
}

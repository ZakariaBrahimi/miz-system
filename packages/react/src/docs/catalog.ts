/*
 * Component catalog: the single source of truth for the docs site (status matrix, usage and
 * copy-code tabs) and the copy registries. Add an entry here for every new component.
 */
export type Status = 'stable' | 'beta' | 'planned' | 'n/a';
export type Category = 'Actions' | 'Forms' | 'Feedback' | 'Overlays' | 'Navigation' | 'Data display' | 'Layout' | 'Money' | 'Brand';

export interface CatalogEntry {
  id: string;
  name: string;
  category: Category;
  description: string;
  react: { status: Status; exports?: string[]; files?: string[]; usage?: string };
  flutter: { status: Status; widgets?: string[]; files?: string[]; usage?: string };
  figma?: { app?: string; partner?: string };
}

const APP = 'UmqvQlnByf8wsYJTffxm4z';
const PARTNER = 'kinZ6XPkjkWVaGrGQT4XlK';
export const figmaUrl = (file: 'app' | 'partner', node: string) =>
  `https://www.figma.com/design/${file === 'app' ? APP : PARTNER}/?node-id=${node.replace(':', '-')}`;

export const catalog: CatalogEntry[] = [
  {
    id: 'button',
    name: 'Button',
    category: 'Actions',
    description: 'Primary, secondary, destructive, success and link buttons with loading (fixed width) and success states.',
    react: {
      status: 'stable',
      exports: ['Button', 'buttonVariants'],
      files: ['Button.tsx'],
      usage: `import { Button, Add } from '@miz/react';

<Button leadingIcon={<Add />} loading={saving} onClick={save}>
  Create key
</Button>`,
    },
    flutter: {
      status: 'stable',
      widgets: ['MizButton'],
      files: ['miz_button.dart'],
      usage: `MizButton(
  label: 'Confirm transfer',
  size: MizButtonSize.lg,
  expand: true,
  loading: isSending,
  onPressed: send,
)`,
    },
    figma: { app: '30:309', partner: '15:2881' },
  },
  {
    id: 'icon-button',
    name: 'Icon button',
    category: 'Actions',
    description: 'Square icon-only button that always carries a tooltip and accessible label.',
    react: { status: 'stable', exports: ['IconButton'], files: ['IconButton.tsx'], usage: `<IconButton label="Delete user" icon={<Trash />} tone="destructive" onClick={…} />` },
    flutter: { status: 'planned' },
  },
  {
    id: 'input',
    name: 'Text input',
    category: 'Forms',
    description: 'Label, icons, helper/error text with shake, success state, password reveal, clear button and counter.',
    react: {
      status: 'stable',
      exports: ['Input'],
      files: ['Input.tsx'],
      usage: `<Input label="Email" placeholder="name@company.dz" error={errors.email} trailingIcon={<Sms />} />`,
    },
    flutter: {
      status: 'stable',
      widgets: ['MizTextField'],
      files: ['miz_text_field.dart'],
      usage: `MizTextField(
  label: 'Email',
  hint: 'name@company.dz',
  errorText: emailError,
  keyboardType: TextInputType.emailAddress,
)`,
    },
    figma: { app: '42:2914', partner: '19:3016' },
  },
  {
    id: 'select',
    name: 'Select',
    category: 'Forms',
    description: 'Field and toolbar (Filter by / Sort by) dropdowns with keyboard support.',
    react: { status: 'stable', exports: ['Select'], files: ['Select.tsx'], usage: `<Select variant="toolbar" placeholder="Filter by" options={[{ value: 'active', label: 'Active' }]} onValueChange={setStatus} />` },
    flutter: { status: 'planned' },
    figma: { partner: '82:7828' },
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    category: 'Forms',
    description: 'Checkbox with drawn tick, indeterminate state and label/description.',
    react: { status: 'stable', exports: ['Checkbox'], files: ['Checkbox.tsx'], usage: `<Checkbox label="View vTPE" checked={canView} onCheckedChange={setCanView} />` },
    flutter: { status: 'stable', widgets: ['Checkbox (themed by MizTheme)'], usage: `Checkbox(value: canView, onChanged: (v) => setState(() => canView = v!))` },
    figma: { app: '40:363', partner: '33:3524' },
  },
  {
    id: 'switch',
    name: 'Switch',
    category: 'Forms',
    description: 'Spring-animated toggle with a 44px hit area.',
    react: { status: 'stable', exports: ['Switch'], files: ['Switch.tsx'], usage: `<Switch label="Enable QR payments" checked={on} onCheckedChange={setOn} />` },
    flutter: { status: 'stable', widgets: ['Switch (themed by MizTheme)'], usage: `Switch(value: on, onChanged: (v) => setState(() => on = v))` },
    figma: { app: '39:346', partner: '584:36519' },
  },
  {
    id: 'otp',
    name: 'OTP code',
    category: 'Forms',
    description: 'Six-box verification code with SMS autofill, paste, error shake and resend countdown.',
    react: { status: 'planned' },
    flutter: {
      status: 'stable',
      widgets: ['MizOtpField', 'MizResendCode'],
      files: ['miz_otp_field.dart'],
      usage: `MizOtpField(
  status: status,
  errorText: 'Incorrect code. Please try again',
  onCompleted: verify,
),
MizResendCode(onResend: resend, seconds: 60)`,
    },
    figma: { app: '166:982', partner: '170:9505' },
  },
  {
    id: 'keypad',
    name: 'Keypad & PIN',
    category: 'Forms',
    description: 'Numeric keypad (amounts and PIN) with haptics, plus PIN dots that pop and shake.',
    react: { status: 'n/a' },
    flutter: {
      status: 'stable',
      widgets: ['MizKeypad', 'MizPinDots'],
      files: ['miz_keypad.dart'],
      usage: `MizPinDots(length: 4, filled: pin.length, error: wrong, errorKey: attempts),
MizKeypad(onDigit: add, onDelete: removeLast, biometricIcon: Iconsax.finger_scan, onBiometric: unlock)`,
    },
  },
  {
    id: 'badge',
    name: 'Status badge',
    category: 'Data display',
    description: 'Status pill with dot, AA text colors and cross-fade on change.',
    react: { status: 'stable', exports: ['Badge', 'StatusBadge'], files: ['Badge.tsx'], usage: `<StatusBadge status="invite-sent" />` },
    flutter: { status: 'stable', widgets: ['MizStatusBadge'], files: ['miz_status_badge.dart'], usage: `MizStatusBadge(label: 'Pending', tone: MizBadgeTone.pending)` },
    figma: { partner: '24:3194' },
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'Data display',
    description: 'Image avatar with initials fallback in a stable tint.',
    react: { status: 'stable', exports: ['Avatar'], files: ['Avatar.tsx'], usage: `<Avatar name="Yacine Fares" src={photoUrl} size={40} />` },
    flutter: { status: 'planned' },
    figma: { app: '40:346' },
  },
  {
    id: 'data-table',
    name: 'Data table',
    category: 'Data display',
    description: 'Sortable, selectable table with skeleton rows, empty state and mobile cards.',
    react: {
      status: 'stable',
      exports: ['DataTable'],
      files: ['DataTable.tsx'],
      usage: `<DataTable
  columns={[{ id: 'name', header: 'Full Name', cell: (u) => u.name, sortable: true }]}
  rows={users}
  getRowId={(u) => u.id}
  sort={sort}
  onSortChange={setSort}
  rowActions={(u) => <IconButton label="Edit user" icon={<Edit2 />} />}
/>`,
    },
    flutter: { status: 'n/a' },
  },
  {
    id: 'pagination',
    name: 'Pagination',
    category: 'Navigation',
    description: 'Range summary and pages with ellipsis; the active page indicator slides.',
    react: { status: 'stable', exports: ['Pagination'], files: ['Pagination.tsx'], usage: `<Pagination page={page} pageSize={9} total={27} onPageChange={setPage} />` },
    flutter: { status: 'n/a' },
  },
  {
    id: 'transaction-tile',
    name: 'Transaction row',
    category: 'Money',
    description: 'Transaction list row with direction color, status and staggered entrance; date headers.',
    react: { status: 'planned' },
    flutter: {
      status: 'stable',
      widgets: ['MizTransactionTile', 'MizDateHeader'],
      files: ['miz_transaction_tile.dart'],
      usage: `MizDateHeader('Today'),
MizTransactionTile(icon: Iconsax.arrow_down_copy, title: 'Received from Yacine', amount: 2500, incoming: true, index: 0)`,
    },
  },
  {
    id: 'balance',
    name: 'Balance',
    category: 'Money',
    description: 'Animated balance with hide/show (card in the app, pill in the dashboard top bar).',
    react: { status: 'stable', exports: ['BalancePill'], files: ['BalancePill.tsx'], usage: `<BalancePill amount={540893.1} currency="DA" />` },
    flutter: { status: 'stable', widgets: ['MizBalanceCard'], files: ['miz_balance_card.dart'], usage: `MizBalanceCard(balance: 7425, spent: 1460, earned: 2460, onAccountTap: openAccount)` },
    figma: { app: '1231:27684' },
  },
  {
    id: 'quick-action',
    name: 'Quick action',
    category: 'Actions',
    description: 'Home action tile with optional KYC lock that explains how to unlock.',
    react: { status: 'n/a' },
    flutter: {
      status: 'stable',
      widgets: ['MizQuickAction'],
      files: ['miz_quick_action.dart'],
      usage: `MizQuickAction(icon: Iconsax.send_2_copy, label: 'Send', locked: !kyc, onTap: send, onLockedTap: explainKyc)`,
    },
    figma: { app: '16388:373980' },
  },
  {
    id: 'tabs',
    name: 'Tabs & segmented control',
    category: 'Navigation',
    description: 'Underline tabs and pill segmented control with a sliding indicator.',
    react: { status: 'stable', exports: ['Tabs', 'SegmentedControl'], files: ['Tabs.tsx'], usage: `<SegmentedControl items={[{ value: 'business', label: 'Business' }, { value: 'technical', label: 'Technical' }]} />` },
    flutter: { status: 'planned' },
    figma: { partner: '7321:163577' },
  },
  {
    id: 'bottom-nav',
    name: 'Bottom navigation',
    category: 'Navigation',
    description: 'App tab bar with outline→bold icons and a sliding indicator.',
    react: { status: 'n/a' },
    flutter: {
      status: 'stable',
      widgets: ['MizBottomNav', 'MizNavItem'],
      files: ['miz_bottom_nav.dart'],
      usage: `MizBottomNav(
  currentIndex: tab,
  onTap: setTab,
  items: const [MizNavItem(icon: Iconsax.home_2_copy, activeIcon: Iconsax.home_2, label: 'Home')],
)`,
    },
    figma: { app: '612:8098' },
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    category: 'Navigation',
    description: 'Dashboard sidebar with sliding active state, groups and a collapsed mode.',
    react: { status: 'stable', exports: ['Sidebar'], files: ['Sidebar.tsx'], usage: `<Sidebar items={nav} activeId={page} onNavigate={go} collapsed={collapsed} footer={<PlanCard />} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '1:2350' },
  },
  {
    id: 'top-bar',
    name: 'Top bar',
    category: 'Navigation',
    description: 'Dashboard header with ⌘K search, balance, notifications and user menu.',
    react: { status: 'stable', exports: ['TopBar', 'NotificationBell'], files: ['TopBar.tsx', 'NotificationBell.tsx'], usage: `<TopBar user={{ name, role }} balance={balance} notifications={12} onSearch={openPalette} />` },
    flutter: { status: 'n/a' },
  },
  {
    id: 'command-palette',
    name: 'Command palette',
    category: 'Navigation',
    description: '⌘K palette to jump to pages and run actions.',
    react: { status: 'stable', exports: ['CommandPalette', 'useCommandShortcut'], files: ['CommandPalette.tsx'], usage: `useCommandShortcut(() => setOpen(true));
<CommandPalette open={open} onOpenChange={setOpen} items={commands} />` },
    flutter: { status: 'n/a' },
  },
  {
    id: 'filter-bar',
    name: 'Filter bar',
    category: 'Forms',
    description: 'Search, filter controls, removable filter chips and a primary action.',
    react: { status: 'stable', exports: ['FilterBar'], files: ['FilterBar.tsx'], usage: `<FilterBar search={q} onSearchChange={setQ} controls={<Select … />} action={<Button>Create New User</Button>} />` },
    flutter: { status: 'n/a' },
  },
  {
    id: 'modal',
    name: 'Modal & confirm',
    category: 'Overlays',
    description: 'Dialog with icon, focus trap and spring entrance; confirm dialog with async loading.',
    react: { status: 'stable', exports: ['Modal', 'ConfirmDialog'], files: ['Modal.tsx'], usage: `<ConfirmDialog open={open} onOpenChange={setOpen} destructive title="Delete user?" onConfirm={remove} />` },
    flutter: { status: 'stable', widgets: ['showMizBottomSheet'], files: ['miz_feedback.dart'], usage: `showMizBottomSheet(context, builder: (c) => KycExplanation())` },
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'Overlays',
    description: 'Delayed tooltip that also opens on keyboard focus.',
    react: { status: 'stable', exports: ['Tooltip'], files: ['Tooltip.tsx'], usage: `<Tooltip content="Resend invite"><button>…</button></Tooltip>` },
    flutter: { status: 'stable', widgets: ['Tooltip (Material)'], usage: `Tooltip(message: 'Resend invite', child: …)` },
  },
  {
    id: 'toast',
    name: 'Toast',
    category: 'Feedback',
    description: 'Toasts with icon, countdown bar, swipe to dismiss and optional Undo action.',
    react: { status: 'stable', exports: ['Toaster', 'notify'], files: ['Toast.tsx'], usage: `<Toaster />  // once, near the root
notify({ tone: 'success', title: 'User deleted', action: { label: 'Undo', onClick: restore } });` },
    flutter: { status: 'stable', widgets: ['MizToast'], files: ['miz_feedback.dart'], usage: `MizToast.show(context, title: 'Code copied', tone: MizToastTone.success)` },
  },
  {
    id: 'loading',
    name: 'Spinner & skeleton',
    category: 'Feedback',
    description: 'Three-dot spinner and shimmering skeleton placeholders.',
    react: { status: 'stable', exports: ['Spinner', 'Skeleton'], files: ['Spinner.tsx', 'Skeleton.tsx'], usage: `<Skeleton className="h-4 w-1/2" />  <Spinner />` },
    flutter: { status: 'stable', widgets: ['MizDotsSpinner', 'MizSkeleton'], files: ['miz_feedback.dart'], usage: `MizSkeleton(width: 160)  MizDotsSpinner()` },
    figma: { app: '1888:21701' },
  },
  {
    id: 'result',
    name: 'Success / failure',
    category: 'Feedback',
    description: 'Animated result mark (circle + drawn check or cross) and Lottie player.',
    react: { status: 'stable', exports: ['SuccessCheck', 'LottieAnimation'], files: ['SuccessCheck.tsx'], usage: `<SuccessCheck tone="success" />` },
    flutter: { status: 'stable', widgets: ['MizResultMark', 'MizLottie'], files: ['miz_feedback.dart'], usage: `MizResultMark(success: paid)` },
    figma: { app: '20516:413097' },
  },
  {
    id: 'empty-state',
    name: 'Empty state',
    category: 'Feedback',
    description: 'Icon, title, description and action for empty lists and errors.',
    react: { status: 'stable', exports: ['EmptyState'], files: ['EmptyState.tsx'], usage: `<EmptyState icon={<Profile2User />} title="No team members yet" action={<Button>Invite</Button>} />` },
    flutter: { status: 'planned' },
  },
  {
    id: 'animated-icon',
    name: 'Animated icon',
    category: 'Feedback',
    description: 'Iconsax icon with spin / shake / pop / bounce / pulse presets.',
    react: { status: 'stable', exports: ['AnimatedIcon', 'getIcon'], files: ['AnimatedIcon.tsx'], usage: `<AnimatedIcon animation="shake" trigger={count}><Notification /></AnimatedIcon>` },
    flutter: { status: 'stable', widgets: ['MizAnimatedIcon'], files: ['miz_feedback.dart'], usage: `MizAnimatedIcon(icon: Iconsax.notification_copy, trigger: count, animation: MizIconAnimation.shake)` },
  },
  {
    id: 'app-shell',
    name: 'App shell & page header',
    category: 'Layout',
    description: 'Dashboard frame (top bar, sidebar, scrolling main) and page title block.',
    react: { status: 'stable', exports: ['AppShell', 'PageHeader', 'PlanCard'], files: ['AppShell.tsx', 'PlanCard.tsx'], usage: `<AppShell topBar={<TopBar … />} sidebar={<Sidebar … />}>
  <PageHeader title="Users Management" description="…" />
</AppShell>` },
    flutter: { status: 'n/a' },
  },
  {
    id: 'logo',
    name: 'Logo',
    category: 'Brand',
    description: 'Mizaniya Pay wordmark, regular and inverse.',
    react: { status: 'stable', exports: ['Logo'], files: ['Logo.tsx'], usage: `<Logo inverse height={28} />` },
    flutter: { status: 'planned' },
  },
  // Partner dashboard · new version
  {
    id: 'dashboard-card',
    name: 'Dashboard card',
    category: 'Layout',
    description: 'White dashboard card with title, aside slot and DeltaPill trend chip.',
    react: { status: 'beta', exports: ['DashboardCard', 'DeltaPill'], files: ['DashboardCard.tsx'], usage: `<DashboardCard title="Payment methods" aside="30 days">…</DashboardCard>` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'kpi-card',
    name: 'KPI card',
    category: 'Data display',
    description: 'Icon, label, count-up value, trend pill and a sparkline / meter visual, with loading skeleton.',
    react: { status: 'beta', exports: ['KpiCard'], files: ['KpiCard.tsx'], usage: `<KpiCard icon={<Chart />} label="Payment volume" value={4820} unit="DZD" delta={{ trend: 'up', label: '21.4%' }} visual={<Sparkline data={series} />} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'sparkline',
    name: 'Sparkline & meter',
    category: 'Data display',
    description: 'Tiny trend line with gradient area, and an accessible progress meter.',
    react: { status: 'beta', exports: ['Sparkline', 'Meter'], files: ['Sparkline.tsx'], usage: `<Sparkline data={[3, 4, 5]} tone="success" label="Rising" />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'stat-card',
    name: 'Stat card',
    category: 'Data display',
    description: 'Coloured stat with weekly trend footer; doubles as a toggle filter (aria-pressed).',
    react: { status: 'beta', exports: ['StatCard'], files: ['StatCard.tsx'], usage: `<StatCard color="blue" icon={<Cards />} label="VTPE transactions" value={123467} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9281:251660' },
  },
  {
    id: 'balance-card',
    name: 'Balance card',
    category: 'Money',
    description: 'Brand gradient balance with hide/show amount, facts and actions.',
    react: { status: 'beta', exports: ['BalanceCard'], files: ['BalanceCard.tsx'], usage: `<BalanceCard amount={7425} facts={facts} actions={actions} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'period-picker',
    name: 'Period picker',
    category: 'Navigation',
    description: 'Radio-group segmented control (Today / 7D / 30D / 12M) with sliding pill and arrow keys.',
    react: { status: 'beta', exports: ['PeriodPicker'], files: ['PeriodPicker.tsx'], usage: `<PeriodPicker label="Period" value={period} onValueChange={setPeriod} options={options} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'area-chart',
    name: 'Area chart',
    category: 'Data display',
    description: 'Responsive current vs previous period chart with keyboard tooltip and screen-reader table.',
    react: { status: 'beta', exports: ['AreaChart', 'ChartLegend'], files: ['AreaChart.tsx'], usage: `<AreaChart data={series} label="Payment volume, last 30 days" />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'donut-chart',
    name: 'Donut chart',
    category: 'Data display',
    description: 'Segmented donut with centre total and linked legend / breakdown highlight.',
    react: { status: 'beta', exports: ['DonutChart', 'DonutLegend', 'DonutBreakdown'], files: ['DonutChart.tsx'], usage: `<DonutChart segments={segments} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'attention-list',
    name: 'Attention list',
    category: 'Feedback',
    description: 'Dismissible to-do rows with tone, action button and animated count.',
    react: { status: 'beta', exports: ['AttentionList', 'AttentionItem'], files: ['AttentionList.tsx'], usage: `<AttentionList>…<AttentionItem … /></AttentionList>` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'recent-operations',
    name: 'Recent operations',
    category: 'Data display',
    description: 'Compact operations table with status dots, skeleton, empty state and stacked mobile layout.',
    react: { status: 'beta', exports: ['RecentOperations'], files: ['RecentOperations.tsx'], usage: `<RecentOperations rows={rows} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '9016:186873' },
  },
  {
    id: 'transaction-tags',
    name: 'Transaction tags',
    category: 'Data display',
    description: 'Source tag, payment status (soft / dot), payout destination and payment method labels.',
    react: { status: 'beta', exports: ['SourceTag', 'PaymentStatus', 'PayoutDestination', 'PaymentMethodLabel'], files: ['TransactionTags.tsx'], usage: `<PaymentStatus status="accepted" /> <SourceTag source="vtpe-business" />` },
    flutter: { status: 'n/a' },
    figma: { partner: '8993:192268' },
  },
  {
    id: 'row-actions',
    name: 'Row actions',
    category: 'Actions',
    description: 'View / edit / delete squares, Enable/Disable toggle and copyable IDs for table rows.',
    react: { status: 'beta', exports: ['RowActions', 'ToggleAction', 'CopyableId'], files: ['RowActions.tsx'], usage: `<RowActions itemLabel="transaction 1234" onView={…} onDelete={…} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '8993:192268' },
  },
  {
    id: 'filter-dropdown',
    name: 'Filter dropdown',
    category: 'Forms',
    description: '"Filter by" menu showing the chosen value as a coloured chip with clear button.',
    react: { status: 'beta', exports: ['FilterDropdown'], files: ['FilterDropdown.tsx'], usage: `<FilterDropdown value={status} onValueChange={setStatus} options={options} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '8993:192268' },
  },
  {
    id: 'date-range-picker',
    name: 'Date range picker',
    category: 'Forms',
    description: 'Presets plus two-month calendar; keyboard navigation, commits on Confirm.',
    react: { status: 'beta', exports: ['DateRangePicker', 'formatDay'], files: ['DateRangePicker.tsx'], usage: `<DateRangePicker value={range} onValueChange={setRange} />` },
    flutter: { status: 'n/a' },
    figma: { partner: '8993:192268' },
  },
  {
    id: 'transaction-summary-banner',
    name: 'Transaction summary banner',
    category: 'Money',
    description: 'Transaction detail header: breadcrumb, status, amount, fee, receipt download and facts.',
    react: { status: 'beta', exports: ['TransactionSummaryBanner'], files: ['TransactionSummaryBanner.tsx'], usage: `<TransactionSummaryBanner … />` },
    flutter: { status: 'n/a' },
    figma: { partner: '8993:192268' },
  },
  // Planned (from the Figma audit)
  { id: 'stepper', name: 'Stepper', category: 'Navigation', description: 'Sign-up / KYC / payment steps.', react: { status: 'planned' }, flutter: { status: 'planned' }, figma: { app: '169:1611', partner: '2115:119895' } },
  { id: 'timer', name: 'Timer', category: 'Feedback', description: 'Payment countdown timer.', react: { status: 'planned' }, flutter: { status: 'planned' }, figma: { partner: '2115:119595' } },
  { id: 'date-input', name: 'Date input', category: 'Forms', description: 'Date field with picker.', react: { status: 'planned' }, flutter: { status: 'planned' }, figma: { app: '334:6078' } },
  { id: 'kyc-upload', name: 'KYC document upload', category: 'Forms', description: 'ID card / passport / selfie capture with states.', react: { status: 'n/a' }, flutter: { status: 'planned' }, figma: { app: '268:3830' } },
  { id: 'receipt', name: 'Receipt', category: 'Money', description: 'Transaction receipt with share / email.', react: { status: 'planned' }, flutter: { status: 'planned' } },
  { id: 'amount-suggestions', name: 'Amount suggestions', category: 'Money', description: 'Quick amount chips (500 / 1000 / 2000).', react: { status: 'n/a' }, flutter: { status: 'planned' }, figma: { app: '6171:45691' } },
];

export const byId = (id: string) => catalog.find((c) => c.id === id);

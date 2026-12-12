# @miz/react

## Unreleased

- Partner "New Version" dashboard and transactions components (KPI/stat cards, balance, area chart, payment methods, attention list, filters, transaction summary).
- Dark mode: `data-miz-mode="dark"`, `useColorMode` and `ColorModeToggle`; Storybook toolbar switch.
- Live updates (`LiveIndicator`, `NewItemsPill`), CSV/PDF export (`ExportMenu`, `toCsv`, `printTable`).
- Page skeletons and illustrated empty/error/offline states (`DashboardSkeleton`, `TablePageSkeleton`, `PageState`).
- `AreaChart`: previous-period compare toggle and drag/keyboard zoom.
- Mobile `BottomNav`; `AppShell` `bottomNav` prop; `TopBar` `actions` prop and a tighter phone layout.
- New sections: Users, V-TPE management and overview, static QR codes, payment links, withdrawals, API keys, plan and billing (`QrCode`, `BarChart`, `DetailHero`, `PlanBilling`, `MoreMenu`, `AccessBits`, `ActivityList`).

## 0.2.0

- First private release on GitHub Packages as `@zakariabrahimi/miz-react` (alias it to `@miz/react`).
- Self-contained: design tokens ship inside the package (`@miz/react/tokens`, `/tokens.css`, `/tailwind.css`).
- Components: Button, IconButton, Input, Select, Checkbox, Switch, FilterBar, StatusBadge, Avatar,
  DataTable, Pagination, Tabs/SegmentedControl, Sidebar, TopBar, BalancePill, NotificationBell,
  CommandPalette, Modal/ConfirmDialog, Tooltip, Toast, Spinner, Skeleton, SuccessCheck, EmptyState,
  AnimatedIcon, AppShell/PageHeader, PlanCard, Logo, plus Iconsax icons (React 19 safe).

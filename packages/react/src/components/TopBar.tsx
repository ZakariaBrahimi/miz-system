import { DropdownMenu } from 'radix-ui';
import { motion } from 'motion/react';
import { ArrowDown2, Command as CommandIcon, LanguageSquare, SearchNormal1, SidebarLeft, Youtube } from '../icons';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Avatar } from './Avatar';
import { BalancePill } from './BalancePill';
import { Logo } from './Logo';
import { NotificationBell } from './NotificationBell';
import { Tooltip } from './Tooltip';

/*
 * Figma: partner header (62px, Primary 600): logo, collapse toggle, "Search… ⌘K" field,
 * green balance pill, tutorial / language / notifications buttons, user (avatar, name, role, chevron).
 * Improvements: search opens a command palette, tooltips on icon buttons, user menu dropdown.
 */
export interface TopBarUser {
  name: string;
  role: string;
  avatarUrl?: string;
}

export interface TopBarProps {
  user: TopBarUser;
  balance?: number;
  notifications?: number;
  onToggleSidebar?: () => void;
  onSearch?: () => void;
  onHelp?: () => void;
  onLanguage?: () => void;
  onNotifications?: () => void;
  /** Items in the user dropdown. */
  userMenu?: { label: string; icon?: ReactNode; destructive?: boolean; onSelect: () => void }[];
  searchPlaceholder?: string;
  /** Extra controls before the bell, e.g. <ColorModeToggle tone="onBrand" />. */
  actions?: ReactNode;
  className?: string;
}

const iconBtn = 'focus-ring inline-flex size-9 items-center justify-center rounded-md bg-white/10 text-white transition-colors hover:bg-white/20';

export function TopBar({ user, balance, notifications = 0, onToggleSidebar, onSearch, onHelp, onLanguage, onNotifications, userMenu = [], searchPlaceholder = 'Search…', actions, className }: TopBarProps) {
  const pop = useMizTransition(transitions.base);
  return (
    <header className={cn('flex h-[62px] shrink-0 items-center gap-2 bg-action-primary px-4 sm:gap-4 text-white md:px-6', className)}>
      <Logo inverse height={28} className="shrink-0" />
      {onToggleSidebar && (
        <Tooltip content="Toggle sidebar" side="bottom">
          <button type="button" aria-label="Toggle sidebar" onClick={onToggleSidebar} className={cn(iconBtn, 'bg-transparent hover:bg-white/10')}>
            <SidebarLeft size={20} className="rtl:-scale-x-100" />
          </button>
        </Tooltip>
      )}
      <button
        type="button"
        onClick={onSearch}
        className="focus-ring ms-2 hidden h-9 w-[360px] max-w-[30vw] items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3 text-md text-white/80 transition-colors hover:bg-white/15 md:flex"
      >
        <SearchNormal1 size={16} aria-hidden />
        <span className="flex-1 text-start">{searchPlaceholder}</span>
        <kbd className="inline-flex items-center gap-0.5 text-xs text-white/80">
          <CommandIcon size={12} aria-hidden />K
        </kbd>
      </button>
      <div className="ms-auto flex min-w-0 items-center gap-1.5 sm:gap-2">
        {balance !== undefined && <BalancePill amount={balance} className="hidden sm:inline-flex" />}
        {onHelp && (
          <Tooltip content="Tutorials" side="bottom">
            <button type="button" aria-label="Tutorials" onClick={onHelp} className={cn(iconBtn, 'hidden sm:inline-flex')}>
              <Youtube size={18} />
            </button>
          </Tooltip>
        )}
        {onLanguage && (
          <Tooltip content="Language" side="bottom">
            <button type="button" aria-label="Language" onClick={onLanguage} className={cn(iconBtn, 'hidden sm:inline-flex')}>
              <LanguageSquare size={18} />
            </button>
          </Tooltip>
        )}
        {actions}
        <NotificationBell count={notifications} onClick={onNotifications} />
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="focus-ring flex items-center gap-3 rounded-md sm:ms-2 px-1 py-1 text-start hover:bg-white/10">
            <Avatar name={user.name} src={user.avatarUrl} size={32} />
            <span className="hidden flex-col lg:flex">
              <span className="text-sm leading-4 font-medium">{user.name}</span>
              <span className="text-sm leading-4 text-white/70">{user.role}</span>
            </span>
            <ArrowDown2 size={16} aria-hidden />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" sideOffset={8} asChild>
              <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={pop} className="z-50 min-w-48 rounded-lg border border-border-default bg-bg-canvas p-1 shadow-md">
                {userMenu.map((m) => (
                  <DropdownMenu.Item
                    key={m.label}
                    onSelect={m.onSelect}
                    className={cn(
                      'flex h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-md outline-none data-[highlighted]:bg-bg-subtle',
                      m.destructive ? 'text-text-error' : 'text-text-default',
                    )}
                  >
                    {m.icon && <span className="inline-flex [&>svg]:size-4">{m.icon}</span>}
                    {m.label}
                  </DropdownMenu.Item>
                ))}
              </motion.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  );
}

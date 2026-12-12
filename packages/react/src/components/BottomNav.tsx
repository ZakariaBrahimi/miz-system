import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useId } from 'react';
import type { Icon } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

export interface BottomNavItem {
  id: string;
  label: string;
  icon: Icon;
  href?: string;
  /** Small count bubble, e.g. pending withdrawals. */
  badge?: number;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  activeId: string;
  onNavigate?: (id: string, href?: string) => void;
  /** Optional centre action (e.g. "Create QR"), rendered as a raised round button. */
  action?: { label: string; icon: ReactNode; onClick: () => void };
  /** `fixed` pins it to the viewport bottom on phones (hidden from md up); `static` for previews. */
  position?: 'fixed' | 'static';
  className?: string;
}

/**
 * Phone navigation bar: 4–5 thumb-reachable destinations, active pill slides between them,
 * respects the iOS home-indicator safe area. Hidden at md and up, where the sidebar takes over.
 */
export function BottomNav({ items, activeId, onNavigate, action, position = 'fixed', className }: BottomNavProps) {
  const id = useId();
  const t = useMizTransition(transitions.snappy);
  const half = Math.ceil(items.length / 2);
  const render = (item: BottomNavItem) => {
    const active = item.id === activeId;
    const IconC = item.icon;
    const Tag = item.href ? 'a' : 'button';
    return (
      <li key={item.id} className="flex flex-1 justify-center">
        <Tag
          {...(item.href ? { href: item.href } : { type: 'button' as const })}
          aria-current={active ? 'page' : undefined}
          onClick={(e: React.MouseEvent) => {
            if (onNavigate) {
              if (item.href) e.preventDefault();
              onNavigate(item.id, item.href);
            }
          }}
          className={cn(
            'focus-ring relative flex min-w-14 flex-col items-center gap-0.5 rounded-xl px-2 pb-1 pt-1.5 text-[11px] leading-normal transition-colors',
            active ? 'font-medium text-primary-600' : 'text-gray-500 hover:text-gray-700',
          )}
        >
          {active && <motion.span layoutId={`${id}-pill`} transition={t} className="absolute inset-x-1.5 top-0 h-[3px] rounded-full bg-primary-600" aria-hidden />}
          <span className="relative">
            <IconC size={22} variant={active ? 'Bold' : 'Linear'} aria-hidden />
            {!!item.badge && (
              <span className="absolute -end-2 -top-1 min-w-4 rounded-full bg-error-500 px-1 text-center text-[10px] font-semibold leading-4 text-white">
                {item.badge > 9 ? '9+' : item.badge}
                <span className="sr-only"> new</span>
              </span>
            )}
          </span>
          {item.label}
        </Tag>
      </li>
    );
  };
  return (
    <nav
      aria-label="Main"
      className={cn(
        'z-40 border-t border-border-default bg-bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden',
        position === 'fixed' && 'fixed inset-x-0 bottom-0',
        className,
      )}
    >
      <ul className="flex items-end px-1 pt-1">
        {items.slice(0, half).map(render)}
        {action && (
          <li className="flex flex-1 justify-center">
            <button
              type="button"
              onClick={action.onClick}
              aria-label={action.label}
              className="focus-ring -mt-5 mb-1 flex size-13 items-center justify-center rounded-full bg-primary-600 text-white shadow-[0_8px_20px_rgba(31,78,103,0.4)] ring-4 ring-bg-canvas transition-transform hover:bg-primary-700 active:scale-95 [&>svg]:size-6"
            >
              {action.icon}
            </button>
          </li>
        )}
        {items.slice(half).map(render)}
      </ul>
    </nav>
  );
}

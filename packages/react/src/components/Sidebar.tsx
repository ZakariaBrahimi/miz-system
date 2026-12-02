import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown2 } from '../icons';
import { useId, useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Tooltip } from './Tooltip';

/*
 * Figma: partner "Sidebar" (241px, #FBFBFB, 52px items, Gray 500 labels, 16px Iconsax outline icons,
 * active item on Primary 50 with Primary 600 text) + "virtual tpe navbar" (expandable group).
 * Improvements: active highlight slides between items, icon switches outline→bold when active,
 * collapsed 72px mode with tooltips (Figma had a collapse button but no collapsed design),
 * expandable groups animate height, RTL-aware.
 */
export interface NavItem {
  id: string;
  label: string;
  icon: (props: { variant: 'Outline' | 'Bold'; size: number }) => ReactNode;
  href?: string;
  badge?: ReactNode;
  children?: Omit<NavItem, 'children' | 'icon'>[];
}

export interface SidebarProps {
  items: NavItem[];
  activeId: string;
  onNavigate?: (id: string, href?: string) => void;
  collapsed?: boolean;
  /** Slot above the nav (e.g. Business / Technical switch). */
  header?: ReactNode;
  /** Slot pinned at the bottom (e.g. PlanCard). */
  footer?: ReactNode;
  className?: string;
}

export function Sidebar({ items, activeId, onNavigate, collapsed = false, header, footer, className }: SidebarProps) {
  const layoutId = useId();
  const width = useMizTransition(transitions.gentle);
  const snap = useMizTransition(transitions.snappy);
  const base = useMizTransition(transitions.base);
  const isActive = (item: NavItem) => item.id === activeId || item.children?.some((c) => c.id === activeId);
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(items.filter(isActive).map((i) => [i.id, true])));

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 241 }}
      transition={width}
      className={cn('flex h-full shrink-0 flex-col justify-between overflow-hidden border-e border-border-default bg-bg-surface px-2 py-6', className)}
      aria-label="Main navigation"
    >
      <div className="flex min-h-0 flex-col gap-4">
        {header && !collapsed && <div className="px-1">{header}</div>}
        <nav className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {items.map((item) => {
            const active = isActive(item);
            const hasChildren = Boolean(item.children?.length);
            const expanded = hasChildren && open[item.id] && !collapsed;
            const row = (
              <button
                type="button"
                aria-current={item.id === activeId ? 'page' : undefined}
                aria-expanded={hasChildren ? expanded : undefined}
                onClick={() => (hasChildren ? setOpen((o) => ({ ...o, [item.id]: !o[item.id] })) : onNavigate?.(item.id, item.href))}
                className={cn(
                  'focus-ring relative flex h-[52px] w-full items-center gap-4 rounded-md px-3 text-md font-medium transition-colors duration-[var(--miz-duration-fast)]',
                  active ? 'text-text-brand' : 'text-text-muted hover:bg-bg-muted hover:text-text-default',
                  collapsed && 'justify-center px-0',
                )}
              >
                {active && !hasChildren && <motion.span layoutId={layoutId} transition={snap} className="absolute inset-0 rounded-md bg-primary-50" />}
                <span className="relative inline-flex shrink-0">{item.icon({ variant: active ? 'Bold' : 'Outline', size: 18 })}</span>
                {!collapsed && <span className="relative flex-1 truncate text-start">{item.label}</span>}
                {!collapsed && item.badge && <span className="relative">{item.badge}</span>}
                {!collapsed && hasChildren && (
                  <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={snap} className="relative inline-flex">
                    <ArrowDown2 size={16} />
                  </motion.span>
                )}
              </button>
            );
            return (
              <div key={item.id}>
                {collapsed ? (
                  <Tooltip content={item.label} side="right">
                    {row}
                  </Tooltip>
                ) : (
                  row
                )}
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.ul
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={base}
                      className="overflow-hidden ps-9"
                    >
                      {item.children!.map((child) => {
                        const childActive = child.id === activeId;
                        return (
                          <li key={child.id}>
                            <button
                              type="button"
                              aria-current={childActive ? 'page' : undefined}
                              onClick={() => onNavigate?.(child.id, child.href)}
                              className={cn(
                                'focus-ring relative flex h-10 w-full items-center rounded-md px-3 text-md transition-colors',
                                childActive ? 'font-medium text-text-brand' : 'text-text-muted hover:text-text-default',
                              )}
                            >
                              {childActive && <motion.span layoutId={layoutId} transition={snap} className="absolute inset-0 rounded-md bg-primary-50" />}
                              <span className="relative truncate">{child.label}</span>
                            </button>
                          </li>
                        );
                      })}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>
      </div>
      {footer && !collapsed && <div className="pt-4">{footer}</div>}
    </motion.aside>
  );
}

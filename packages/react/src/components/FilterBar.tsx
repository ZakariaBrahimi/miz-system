import { AnimatePresence, motion } from 'motion/react';
import { CloseCircle, SearchNormal1 } from '../icons';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Input } from './Input';

/*
 * Figma: "Filters Container" (search + Filter by + Sort by + primary action, 44px tall).
 * Improvements: active filters as removable chips that pop in, "Clear all", clearable search.
 */
export interface ActiveFilter {
  id: string;
  label: ReactNode;
}

export interface FilterBarProps {
  search?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Selects / menus (Filter by, Sort by…). */
  controls?: ReactNode;
  /** Right-aligned primary action (e.g. "Create New User"). */
  action?: ReactNode;
  activeFilters?: ActiveFilter[];
  onRemoveFilter?: (id: string) => void;
  onClearAll?: () => void;
  className?: string;
}

export function FilterBar({ search, onSearchChange, searchPlaceholder = 'Search', controls, action, activeFilters = [], onRemoveFilter, onClearAll, className }: FilterBarProps) {
  const pop = useMizTransition(transitions.bouncy);
  const fade = useMizTransition(transitions.fast);
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center gap-3">
        {onSearchChange && (
          <div className="w-full sm:w-[260px]">
            <Input
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={search ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              onClear={() => onSearchChange('')}
              clearable
              leadingIcon={<SearchNormal1 />}
              containerClassName="[&>div]:bg-bg-canvas"
            />
          </div>
        )}
        {controls}
        {action && <div className="ms-auto">{action}</div>}
      </div>
      <AnimatePresence initial={false}>
        {activeFilters.length > 0 && (
          <motion.div layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={fade} className="flex flex-wrap items-center gap-2 overflow-hidden">
            <AnimatePresence initial={false} mode="popLayout">
              {activeFilters.map((f) => (
                <motion.span
                  layout
                  key={f.id}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={pop}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-primary-50 ps-3 pe-1.5 text-sm text-primary-700"
                >
                  {f.label}
                  <button type="button" aria-label="Remove filter" onClick={() => onRemoveFilter?.(f.id)} className="focus-ring inline-flex rounded-full text-primary-500 hover:text-primary-700">
                    <CloseCircle size={16} />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
            {onClearAll && (
              <button type="button" onClick={onClearAll} className="focus-ring rounded-sm px-1 text-sm font-medium text-text-muted hover:text-text-default hover:underline">
                Clear all
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { cva, type VariantProps } from 'class-variance-authority';
import { AnimatePresence, motion } from 'motion/react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: Components › Status (partner 24:3194) — All / Active / Inactive / Deleted / Pending / Suspended,
 * h-32 rounded-6 text-12. Improvements: status dot so color isn't the only signal, AA-contrast text
 * (Figma Pending/Inactive/Active text failed contrast), cross-fade on status change, optional pulse.
 */
export const badgeVariants = cva('inline-flex items-center gap-1.5 whitespace-nowrap rounded-[6px] font-normal', {
  variants: {
    tone: {
      brand: 'bg-primary-100 text-primary-600',
      success: 'bg-success-50 text-text-success',
      warning: 'bg-warning-50 text-text-warning',
      error: 'bg-error-50 text-text-error',
      pending: 'bg-secondary-50 text-secondary-800',
      neutral: 'bg-gray-100 text-gray-600',
    },
    size: {
      sm: 'h-6 px-2 text-xs',
      md: 'h-8 px-2.5 text-sm',
    },
  },
  defaultVariants: { tone: 'neutral', size: 'md' },
});

const dotColor: Record<NonNullable<VariantProps<typeof badgeVariants>['tone']>, string> = {
  brand: 'bg-primary-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  error: 'bg-error-500',
  pending: 'bg-secondary-600',
  neutral: 'bg-gray-400',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Show the colored status dot (on by default). */
  dot?: boolean;
  /** Gently pulse the dot, e.g. for "Invite sent" / "Processing". */
  pulse?: boolean;
  icon?: ReactNode;
}

export function Badge({ tone, size, dot = true, pulse, icon, className, children, ...props }: BadgeProps) {
  const t = tone ?? 'neutral';
  const fade = useMizTransition(transitions.base);
  return (
    <span className={cn(badgeVariants({ tone, size }), className)} {...props}>
      {icon ??
        (dot && (
          <span className="relative inline-flex size-1.5">
            {pulse && <span className={cn('absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:hidden', dotColor[t])} />}
            <span className={cn('relative size-1.5 rounded-full', dotColor[t])} />
          </span>
        ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={String(children)} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={fade}>
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export type Status = 'all' | 'active' | 'inactive' | 'deleted' | 'pending' | 'suspended' | 'invite-sent' | 'invite-expired' | 'settled' | 'rejected' | 'cancelled';

const statusMap: Record<Status, { tone: NonNullable<BadgeProps['tone']>; label: string; pulse?: boolean }> = {
  all: { tone: 'brand', label: 'All' },
  active: { tone: 'success', label: 'Active' },
  settled: { tone: 'success', label: 'Settled' },
  inactive: { tone: 'warning', label: 'Inactive' },
  deleted: { tone: 'error', label: 'Deleted' },
  rejected: { tone: 'error', label: 'Rejected' },
  'invite-expired': { tone: 'error', label: 'Invite Expired' },
  pending: { tone: 'pending', label: 'Pending', pulse: true },
  'invite-sent': { tone: 'neutral', label: 'Invite Sent', pulse: true },
  // Figma "Suspend" was yellow-on-yellow; mapped to warning colors for legibility.
  suspended: { tone: 'warning', label: 'Suspended' },
  cancelled: { tone: 'neutral', label: 'Cancelled' },
};

export interface StatusBadgeProps extends Omit<BadgeProps, 'tone' | 'children'> {
  status: Status;
  /** Override the default English label (e.g. for i18n). */
  label?: ReactNode;
}

/** Status pill with the dashboard's standard status → color mapping. */
export function StatusBadge({ status, label, pulse, ...props }: StatusBadgeProps) {
  const s = statusMap[status];
  return (
    <Badge tone={s.tone} pulse={pulse ?? s.pulse} {...props}>
      {label ?? s.label}
    </Badge>
  );
}

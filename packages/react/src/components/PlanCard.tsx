import { MedalStar } from '../icons';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Button } from './Button';

/* Figma: sidebar "Plan & Subscription" card (navy, coins illustration, white "Update Plan" button). */
export interface PlanCardProps {
  title?: ReactNode;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function PlanCard({
  title = 'Plan & Subscription',
  description = 'Manage your plan and keep your QR payment service active.',
  actionLabel = 'Update Plan',
  onAction,
  className,
}: PlanCardProps) {
  return (
    <div className={cn('relative overflow-hidden rounded-lg bg-gradient-to-br from-primary-600 to-primary-800 p-3 text-white', className)}>
      <div aria-hidden className="pointer-events-none absolute -end-6 -top-6 size-24 rounded-full bg-secondary-500/15 blur-xl" />
      <MedalStar size={24} className="mb-2 text-secondary-400" aria-hidden />
      <p className="text-md font-[var(--miz-font-weight-strong)]">{title}</p>
      <p className="mt-1 text-sm text-white/80">{description}</p>
      <Button variant="secondary" fullWidth className="mt-3 border-transparent font-[var(--miz-font-weight-strong)] text-primary-700" onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}

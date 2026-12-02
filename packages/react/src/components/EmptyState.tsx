import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/** Improvement: friendly empty / error states (Figma had none for most tables). */
export function EmptyState({ icon, title, description, action, className }: { icon?: ReactNode; title: ReactNode; description?: ReactNode; action?: ReactNode; className?: string }) {
  const t = useMizTransition(transitions.slow);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={t} className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      {icon && <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-primary-50 text-primary-500 [&>svg]:size-7">{icon}</div>}
      <p className="text-lg font-[var(--miz-font-weight-strong)] text-text-strong">{title}</p>
      {description && <p className="mt-1 max-w-sm text-md text-text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  );
}

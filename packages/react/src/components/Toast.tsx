import { Toaster as SonnerToaster, toast as sonner } from 'sonner';
import { motion } from 'motion/react';
import { CloseCircle, Danger, InfoCircle, TickCircle, Warning2 } from '../icons';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { useMizTransition } from '../motion';

/*
 * Improvements over Figma (copied/saved feedback was inline only): stacked toasts that slide in,
 * swipe to dismiss, countdown bar, optional action (e.g. Undo after delete).
 */
type Tone = 'success' | 'error' | 'warning' | 'info';

const tones: Record<Tone, { icon: ReactNode; ring: string; bar: string }> = {
  success: { icon: <TickCircle variant="Bold" size={20} />, ring: 'text-success-500', bar: 'bg-success-500' },
  error: { icon: <Danger variant="Bold" size={20} />, ring: 'text-error-500', bar: 'bg-error-500' },
  warning: { icon: <Warning2 variant="Bold" size={20} />, ring: 'text-warning-500', bar: 'bg-warning-500' },
  info: { icon: <InfoCircle variant="Bold" size={20} />, ring: 'text-primary-500', bar: 'bg-primary-500' },
};

export interface NotifyOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: Tone;
  /** Milliseconds before auto-dismiss. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

function ToastCard({ id, title, description, tone = 'info', duration = 5000, action }: NotifyOptions & { id: string | number }) {
  const t = tones[tone];
  const bar = useMizTransition({ duration: duration / 1000, ease: 'linear' });
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className="relative flex w-[356px] max-w-[calc(100vw-32px)] items-start gap-3 overflow-hidden rounded-lg border border-border-default bg-bg-canvas p-4 font-[family-name:var(--miz-font-family-sans)] shadow-md"
    >
      <span className={cn('mt-0.5 shrink-0', t.ring)}>{t.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-md font-medium text-text-strong">{title}</p>
        {description && <p className="mt-0.5 text-sm text-text-muted">{description}</p>}
        {action && (
          <button
            type="button"
            className="focus-ring mt-2 rounded-sm text-sm font-medium text-text-brand hover:underline"
            onClick={() => {
              action.onClick();
              sonner.dismiss(id);
            }}
          >
            {action.label}
          </button>
        )}
      </div>
      <button type="button" aria-label="Dismiss" className="focus-ring shrink-0 rounded-full text-text-muted hover:text-text-default" onClick={() => sonner.dismiss(id)}>
        <CloseCircle size={18} />
      </button>
      <motion.span
        aria-hidden
        className={cn('absolute bottom-0 start-0 h-0.5 origin-left rtl:origin-right', t.bar)}
        style={{ width: '100%' }}
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={bar}
      />
    </div>
  );
}

/** Show a toast. Returns its id (use `dismissToast(id)` to close it early). */
export function notify(options: NotifyOptions) {
  return sonner.custom((id) => <ToastCard id={id} {...options} />, { duration: options.duration ?? 5000 });
}
export const dismissToast = sonner.dismiss;

/** Mount once near the root of the app. */
export function Toaster({ position = 'bottom-right', dir }: { position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center'; dir?: 'ltr' | 'rtl' }) {
  return <SonnerToaster position={position} dir={dir} gap={10} visibleToasts={4} toastOptions={{ unstyled: true }} />;
}

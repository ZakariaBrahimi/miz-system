import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { Briefcase, Code, Copy, Danger, Eye, EyeSlash, InfoCircle, TickCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Small pieces from the Users and API keys pages:
 * - RoleChip  (Figma "🧩 Users · Role chip" 9242:243659): outlined pill, Business = briefcase in
 *   Primary, Technical = code icon in green.
 * - SecretKey (Key management table): masked "*********" + a small "View key" chip; suspended or
 *   pending keys are greyed out. Improvement: reveal is a toggle with aria-pressed, auto-hides after
 *   30s, and a copy button appears while visible.
 * - InlineAlert ("Do not share your API key…" bar): icon + message on a subtle tinted bar.
 * - MiniStat (Withdrawals "On its way" / "Withdrawn this year"): icon tile, label, big value.
 */

export function RoleChip({ role, label }: { role: 'business' | 'technical'; label?: ReactNode }) {
  const business = role === 'business';
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-bg-canvas px-2.5 py-1 text-[13px] leading-normal text-gray-800">
      {business ? <Briefcase size={15} className="text-primary-500" aria-hidden /> : <Code size={15} className="text-success-500" aria-hidden />}
      {label ?? (business ? 'Business' : 'Technical')}
    </span>
  );
}

export interface SecretKeyProps {
  value: string;
  /** Disabled for suspended / pending keys. */
  disabled?: boolean;
  /** Visible characters at each end when revealed but truncated. */
  visible?: number;
  label?: string;
}

export function SecretKey({ value, disabled, visible = 6, label = 'API key' }: SecretKeyProps) {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState(false);
  const t = useMizTransition(transitions.fast);
  const reveal = () => {
    const next = !shown;
    setShown(next);
    if (next) window.setTimeout(() => setShown(false), 30_000);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* ignore */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  const short = value.length > visible * 2 + 3 ? `${value.slice(0, visible)}…${value.slice(-visible)}` : value;
  return (
    <span className={cn('inline-flex items-center gap-2', disabled && 'opacity-40')}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.code
          key={String(shown)}
          initial={{ opacity: 0, filter: 'blur(3px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(3px)' }}
          transition={t}
          className={cn('font-mono text-[12px] leading-normal text-gray-800', !shown && 'tracking-[2px]')}
          title={shown ? value : undefined}
        >
          {shown ? short : '*********'}
        </motion.code>
      </AnimatePresence>
      <button
        type="button"
        disabled={disabled}
        aria-pressed={shown}
        aria-label={`${shown ? 'Hide' : 'View'} ${label}`}
        onClick={reveal}
        className="focus-ring inline-flex h-6 items-center gap-1 rounded-md border border-border-default px-2 text-[11px] leading-normal text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed"
      >
        {shown ? <EyeSlash size={12} aria-hidden /> : <Eye size={12} aria-hidden />}
        {shown ? 'Hide' : 'View key'}
      </button>
      {shown && !disabled && (
        <button type="button" onClick={copy} aria-label={copied ? `${label} copied` : `Copy ${label}`} className="focus-ring inline-flex size-6 items-center justify-center rounded-md text-gray-500 hover:bg-gray-50">
          {copied ? <TickCircle size={14} className="text-success-500" aria-hidden /> : <Copy size={14} aria-hidden />}
        </button>
      )}
    </span>
  );
}

export function InlineAlert({ tone = 'warning', icon, children, action, className }: { tone?: 'warning' | 'info' | 'error'; icon?: ReactNode; children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'note'}
      className={cn(
        'flex items-center gap-3 rounded-xl border px-4 py-3 text-[14px] leading-normal',
        tone === 'warning' && 'border-border-default bg-(--miz-dash-tile) text-gray-800',
        tone === 'info' && 'border-primary-200 bg-primary-50 text-gray-800',
        tone === 'error' && 'border-error-500/30 bg-(--miz-dash-error-soft) text-error-700',
        className,
      )}
    >
      <span className="shrink-0 [&>svg]:size-5" aria-hidden>
        {icon ?? (tone === 'info' ? <InfoCircle /> : <Danger />)}
      </span>
      <p className="min-w-0 flex-1">{children}</p>
      {action}
    </div>
  );
}

export function MiniStat({ icon, label, value, className }: { icon: ReactNode; label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-4 rounded-2xl border border-border-default bg-bg-canvas p-4 leading-normal', className)}>
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-(--miz-dash-tile) text-primary-500 [&>svg]:size-[18px]" aria-hidden>
          {icon}
        </span>
        <span className="text-[14px] text-gray-700">{label}</span>
      </div>
      <p className="text-[22px] font-semibold text-gray-900">{value}</p>
    </div>
  );
}

/** V-TPE table "3 Remaining" / "0 Remaining" next to the QR code count. */
export function RemainingChip({ count, label = 'Remaining' }: { count: number; label?: string }) {
  return (
    <span className={cn('rounded-md px-1.5 py-0.5 text-[11px] font-medium leading-normal', count > 0 ? 'bg-(--miz-dash-warning-soft) text-(--miz-dash-warning-text)' : 'bg-(--miz-dash-error-soft) text-error-700')}>
      {count} {label}
    </span>
  );
}

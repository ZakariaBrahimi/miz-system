import { motion } from 'motion/react';
import { useId, type ReactNode } from 'react';
import { ArrowRight2, Calendar, Crown1, Refresh2, TickCircle } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: "🧩 Plan & billing" components (9212:*) and Withdrawals "Withdrawals this month"
 * (8530:580265): current plan card with renewal progress, plan-usage tiles (normal / almost full /
 * unlimited), plan cards for the compare page (one highlighted "Most popular" in the brand
 * gradient), the Monthly / Yearly −20% toggle, and the segmented monthly quota meter.
 * Improvements: every meter is a real progressbar with text values; "almost full" is announced in
 * words, not just orange; the billing toggle is a radio group; plan cards say which is current.
 */

/* ---------------------------------------------------------------- QuotaMeter */
export interface QuotaMeterProps {
  title: ReactNode;
  used: number;
  limit: number;
  /** e.g. "on Starter plan". */
  context?: ReactNode;
  /** e.g. "resets 1 January". */
  resets?: ReactNode;
  action?: { label: ReactNode; onClick?: () => void; href?: string };
  className?: string;
}

/** Segmented meter: one segment per allowed use (≤ 12), else a continuous bar. */
export function QuotaMeter({ title, used, limit, context, resets, action, className }: QuotaMeterProps) {
  const t = useMizTransition(transitions.base);
  const left = Math.max(0, limit - used);
  const segmented = limit <= 12;
  const full = left === 0;
  return (
    <section className={cn('flex flex-col gap-3 rounded-2xl border border-border-default bg-bg-canvas p-4 leading-normal', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[14px] font-medium text-gray-900">{title}</h2>
        <p className="text-[12px] text-gray-500">
          <span className="text-[16px] font-semibold text-gray-900">{used}</span> of {limit} {context}
        </p>
      </div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-valuetext={`${used} of ${limit} used, ${left} left`} className="flex gap-1.5">
        {segmented ? (
          Array.from({ length: limit }, (_, i) => (
            <motion.span
              key={i}
              className={cn('h-1.5 flex-1 rounded-full', i < used ? (full ? 'bg-error-500' : 'bg-primary-500') : 'bg-gray-200')}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ ...t, delay: (t as { duration?: number }).duration === 0 ? 0 : i * 0.05 }}
              style={{ transformOrigin: 'left' }}
            />
          ))
        ) : (
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
            <motion.span className="block h-full rounded-full bg-primary-500" initial={{ width: 0 }} animate={{ width: `${Math.min(100, (used / limit) * 100)}%` }} transition={t} />
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
        <span className={full ? 'font-medium text-error-500' : 'text-gray-500'}>
          {full ? 'Limit reached' : `${left} left`}
          {resets && <> · {resets}</>}
        </span>
        {action &&
          (action.href ? (
            <a href={action.href} className="focus-ring inline-flex items-center gap-0.5 rounded font-medium text-primary-500 hover:text-primary-600">
              {action.label}
              <ArrowRight2 size={14} className="rtl:rotate-180" aria-hidden />
            </a>
          ) : (
            <button type="button" onClick={action.onClick} className="focus-ring inline-flex items-center gap-0.5 rounded font-medium text-primary-500 hover:text-primary-600">
              {action.label}
              <ArrowRight2 size={14} className="rtl:rotate-180" aria-hidden />
            </button>
          ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- UsageCard */
export interface UsageCardProps {
  icon: ReactNode;
  label: ReactNode;
  used: number;
  /** Omit (or `Infinity`) for unlimited. */
  limit?: number;
  /** Noun after the number when unlimited, e.g. "keys in use". */
  unit?: string;
  /** Helper under the bar; defaults to "N left". */
  helper?: ReactNode;
  /** Ratio from which the card turns orange ("Almost full"). Default 0.75. */
  warnAt?: number;
  className?: string;
}

export function UsageCard({ icon, label, used, limit, unit, helper, warnAt = 0.75, className }: UsageCardProps) {
  const t = useMizTransition(transitions.slow);
  const unlimited = limit === undefined || !Number.isFinite(limit);
  const ratio = unlimited ? 0 : used / (limit || 1);
  const full = !unlimited && used >= limit!;
  const warn = !unlimited && !full && ratio >= warnAt;
  const left = unlimited ? 0 : Math.max(0, limit! - used);
  return (
    <div
      className={cn(
        'flex flex-col gap-2.5 rounded-xl border p-4 leading-normal',
        full ? 'border-error-500/40 bg-(--miz-dash-error-soft)' : warn ? 'border-warning-500/40 bg-(--miz-dash-warning-soft)' : 'border-border-default bg-bg-canvas',
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className={cn('flex size-8 items-center justify-center rounded-lg [&>svg]:size-[18px]', warn ? 'text-warning-500' : full ? 'text-error-500' : 'bg-gray-50 text-gray-700')} aria-hidden>
          {icon}
        </span>
        <span className="flex-1 text-[14px] font-medium text-gray-900">{label}</span>
        {unlimited && <span className="rounded-full bg-(--miz-dash-success-soft) px-2 py-0.5 text-[11px] font-medium text-success-700">∞ Unlimited</span>}
        {warn && <span className="text-[11px] font-medium text-(--miz-dash-warning-text)">Almost full</span>}
        {full && <span className="text-[11px] font-medium text-error-700">Limit reached</span>}
      </div>
      <p className="text-gray-500">
        <span className="text-[18px] font-semibold text-gray-900">{used.toLocaleString('en-US')}</span>{' '}
        {unlimited ? <span className="text-[13px]">{unit}</span> : <span className="text-[13px]">/ {limit!.toLocaleString('en-US')}</span>}
      </p>
      {unlimited ? (
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="h-1 flex-1 rounded-full bg-success-500/25" />
          ))}
        </div>
      ) : (
        <div role="progressbar" aria-label={typeof label === 'string' ? label : undefined} aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} className="h-1.5 overflow-hidden rounded-full bg-gray-100">
          <motion.div className={cn('h-full rounded-full', full ? 'bg-error-500' : warn ? 'bg-warning-500' : 'bg-primary-600')} initial={{ width: 0 }} animate={{ width: `${Math.min(100, ratio * 100)}%` }} transition={t} />
        </div>
      )}
      <p className={cn('text-[12px]', warn ? 'text-(--miz-dash-warning-text)' : full ? 'text-error-700' : 'text-gray-500')}>
        {helper ?? (unlimited ? 'No limit on your plan' : `${left.toLocaleString('en-US')} left`)}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- CurrentPlanCard */
export interface CurrentPlanCardProps {
  name: ReactNode;
  status?: 'active' | 'expiring' | 'expired';
  cycle: 'Monthly' | 'Yearly';
  price: ReactNode;
  /** e.g. "VAT included". */
  priceNote?: ReactNode;
  renewsOn: ReactNode;
  /** Days elapsed / total in the cycle, for the progress bar. */
  day: number;
  cycleDays: number;
  cycleRange?: ReactNode;
  facts?: { icon?: ReactNode; label: ReactNode; value: ReactNode }[];
  onCancelRenewal?: () => void;
  onChangePlan?: () => void;
  onRenew?: () => void;
  className?: string;
}

const planStatus = {
  active: { label: 'Active', cls: 'bg-(--miz-dash-success-soft) text-success-700' },
  expiring: { label: 'Expiring soon', cls: 'bg-(--miz-dash-warning-soft) text-(--miz-dash-warning-text)' },
  expired: { label: 'Expired', cls: 'bg-(--miz-dash-error-soft) text-error-700' },
};

export function CurrentPlanCard({ name, status = 'active', cycle, price, priceNote = 'VAT included', renewsOn, day, cycleDays, cycleRange, facts = [], onCancelRenewal, onChangePlan, onRenew, className }: CurrentPlanCardProps) {
  const t = useMizTransition(transitions.slow);
  const left = Math.max(0, cycleDays - day);
  const s = planStatus[status];
  return (
    <section className={cn('flex flex-col gap-5 rounded-2xl border border-border-default bg-bg-canvas p-5 leading-normal sm:p-6', className)} aria-label="Current plan">
      <div className="flex flex-wrap items-start gap-4">
        <span className="flex size-12 items-center justify-center rounded-xl bg-gray-50 text-primary-600" aria-hidden>
          <Crown1 size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-gray-500">Your current plan</p>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[20px] font-semibold text-gray-900">{name}</h2>
            <span className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium', s.cls)}>
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              {s.label}
            </span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[12px] font-medium text-gray-700">{cycle}</span>
          </div>
        </div>
        <div className="text-end">
          <p className="text-[22px] font-semibold text-gray-900">
            {price} <span className="text-[13px] font-normal text-gray-500">/ {cycle === 'Monthly' ? 'month' : 'year'}</span>
          </p>
          {priceNote && <p className="text-[11px] text-gray-400">{priceNote}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-2.5 rounded-xl bg-gray-50 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[14px] font-medium text-gray-900">
            <Calendar size={18} className="text-gray-500" aria-hidden />
            Renews on {renewsOn}
          </p>
          <p className={cn('text-[12px] font-semibold', left <= 3 ? 'text-error-500' : 'text-primary-600')}>{left} days left</p>
        </div>
        <div role="progressbar" aria-label="Billing cycle" aria-valuemin={0} aria-valuemax={cycleDays} aria-valuenow={day} aria-valuetext={`Day ${day} of ${cycleDays}`} className="h-1.5 overflow-hidden rounded-full bg-gray-200">
          <motion.div className="h-full rounded-full bg-primary-600" initial={{ width: 0 }} animate={{ width: `${(day / cycleDays) * 100}%` }} transition={t} />
        </div>
        <p className="text-[12px] text-gray-500">
          {cycleRange && <>Cycle {cycleRange} · </>}Day {day} of {cycleDays}
        </p>
      </div>

      {facts.length > 0 && (
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {facts.map((f, i) => (
            <div key={i} className="flex items-center gap-3">
              {f.icon && <span className="flex size-9 items-center justify-center rounded-lg bg-gray-50 text-gray-600 [&>svg]:size-[18px]">{f.icon}</span>}
              <div>
                <dt className="text-[12px] text-gray-500">{f.label}</dt>
                <dd className="text-[14px] font-semibold text-gray-900">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {onCancelRenewal && (
          <button type="button" onClick={onCancelRenewal} className="focus-ring me-auto rounded text-[14px] font-medium text-gray-600 hover:text-error-500">
            Cancel auto-renewal
          </button>
        )}
        <div className="ms-auto flex flex-wrap gap-3">
          {onChangePlan && (
            <button type="button" onClick={onChangePlan} className="focus-ring inline-flex h-10 items-center gap-2 rounded-[10px] border border-border-default bg-bg-canvas px-4 text-[14px] font-medium text-gray-800 hover:bg-gray-50">
              Change plan
            </button>
          )}
          {onRenew && (
            <button type="button" onClick={onRenew} className="focus-ring inline-flex h-10 items-center gap-2 rounded-[10px] bg-primary-600 px-4 text-[14px] font-medium text-white hover:bg-primary-700">
              <Refresh2 size={18} aria-hidden />
              Renew now
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- BillingToggle */
export function BillingToggle({ value, onValueChange, discount = '-20%', className }: { value: 'monthly' | 'yearly'; onValueChange: (v: 'monthly' | 'yearly') => void; discount?: string; className?: string }) {
  const id = useId();
  const t = useMizTransition(transitions.snappy);
  const opts = [
    { v: 'monthly' as const, label: 'Monthly' },
    { v: 'yearly' as const, label: 'Yearly' },
  ];
  return (
    <div
      role="radiogroup"
      aria-label="Billing period"
      className={cn('relative inline-flex rounded-xl bg-gray-100 p-1', className)}
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          const next = value === 'monthly' ? 'yearly' : 'monthly';
          onValueChange(next);
          (e.currentTarget.querySelector(`[data-v="${next}"]`) as HTMLElement | null)?.focus();
        }
      }}
    >
      {opts.map((o) => {
        const on = value === o.v;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={on}
            data-v={o.v}
            tabIndex={on ? 0 : -1}
            onClick={() => onValueChange(o.v)}
            className={cn('focus-ring relative h-9 min-w-28 rounded-lg px-5 text-[13px] leading-normal', on ? 'font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-800')}
          >
            {on && <motion.span layoutId={`${id}-pill`} transition={t} className="absolute inset-0 rounded-lg bg-bg-canvas shadow-[0_1px_3px_rgba(15,23,42,0.12)]" />}
            <span className="relative">{o.label}</span>
            {o.v === 'yearly' && discount && (
              <span className="absolute -end-1 -top-2 rounded-[4px] bg-secondary-500 px-1 text-[10px] font-semibold leading-4 text-[#183B4E]">{discount}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- PricingCard */
export interface PricingCardProps {
  icon: ReactNode;
  name: ReactNode;
  description: ReactNode;
  price: ReactNode;
  period?: string;
  billingNote?: ReactNode;
  /** `current` disables the button; `featured` uses the brand gradient ("Most popular"). */
  state?: 'default' | 'current' | 'featured';
  badge?: ReactNode;
  cta: { label: ReactNode; onClick?: () => void };
  featuresTitle?: ReactNode;
  features: ReactNode[];
  className?: string;
}

export function PricingCard({ icon, name, description, price, period = '/month', billingNote, state = 'default', badge, cta, featuresTitle, features, className }: PricingCardProps) {
  const featured = state === 'featured';
  const current = state === 'current';
  return (
    <article
      aria-current={current ? 'true' : undefined}
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border bg-bg-canvas leading-normal transition-shadow hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]',
        current ? 'border-2 border-primary-600' : 'border-border-default',
        className,
      )}
    >
      <div className={cn('flex flex-col gap-3 p-5', featured && 'm-1.5 rounded-xl bg-[linear-gradient(140deg,#1f4e67_0%,#2f769d_100%)] text-white')}>
        <div className="flex items-start justify-between gap-2">
          <span className={cn('flex size-11 items-center justify-center rounded-xl [&>svg]:size-6', featured ? 'bg-white/15 text-white' : 'bg-primary-50 text-primary-500')} aria-hidden>
            {icon}
          </span>
          {badge && <span className={cn('rounded-full px-2.5 py-1 text-[12px] font-medium', featured ? 'bg-white text-[#1F4E67]' : 'bg-gray-50 text-gray-700')}>{badge}</span>}
        </div>
        <div>
          <h3 className={cn('text-[20px] font-semibold', featured ? 'text-white' : 'text-gray-900')}>{name}</h3>
          <p className={cn('mt-1 min-h-10 text-[13px]', featured ? 'text-white/80' : 'text-gray-500')}>{description}</p>
        </div>
        <p className={cn('text-[24px] font-semibold', featured ? 'text-white' : 'text-primary-500')}>
          {price} <span className={cn('text-[13px] font-normal', featured ? 'text-white/70' : 'text-gray-500')}>{period}</span>
        </p>
        {billingNote && <p className={cn('-mt-2 text-[12px]', featured ? 'text-white/70' : 'text-gray-500')}>{billingNote}</p>}
        <button
          type="button"
          disabled={current}
          onClick={cta.onClick}
          className={cn(
            'focus-ring mt-1 h-11 rounded-[10px] text-[14px] font-medium transition-colors disabled:cursor-default',
            featured ? 'bg-white text-[#1F4E67] hover:bg-white/90' : current ? 'bg-gray-50 text-gray-400' : 'border border-border-default text-gray-900 hover:bg-gray-50',
          )}
        >
          {current ? 'Current plan' : cta.label}
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
        {featuresTitle && <p className="text-[13px] text-gray-600">{featuresTitle}</p>}
        <ul className="flex flex-col gap-2.5">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[14px] text-gray-800">
              <TickCircle size={18} variant="Bold" className="mt-px shrink-0 text-success-500" aria-hidden />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

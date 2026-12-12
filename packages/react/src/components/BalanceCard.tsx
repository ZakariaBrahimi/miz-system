import NumberFlow from '@number-flow/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import glowBlue from '../assets/balance-glow-1.svg?raw';
import glowYellow from '../assets/balance-glow-2.svg?raw';
import { Eye, EyeSlash } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: partner dashboard "Balance" (9016:187521): 400×248 navy gradient card (140°, #1F4E67 →
 * #2F769D), 20px radius, soft brand shadow, two decorative circles, "Available balance" + currency
 * chip, 40px whole part + 18px decimals, pending settlement / next payout, white primary action and
 * glass secondary action.
 * Improvements: the amount counts up, a hide/show toggle for shoulder-surfing (common in banking
 * apps), any number of facts and actions, and the decimals stay smaller like in the design.
 */
export interface BalanceCardProps {
  label?: ReactNode;
  amount: number;
  currency?: string;
  /** Small facts under the amount, e.g. pending settlement and next payout. */
  facts?: { label: ReactNode; value: ReactNode }[];
  /** Usually one primary (white) and one secondary (glass) action. */
  actions?: { label: ReactNode; icon?: ReactNode; onClick?: () => void; variant?: 'primary' | 'glass' | 'accent' }[];
  /** Line under the amount, e.g. "Requests usually paid in 1–2 business days". */
  note?: ReactNode;
  /** Show the eye toggle that masks the amount. */
  hideable?: boolean;
  locale?: string;
  className?: string;
}

export function BalanceCard({ label = 'Available balance', amount, currency = 'DZD', facts = [], actions = [], note, hideable = true, locale = 'en-US', className }: BalanceCardProps) {
  const [hidden, setHidden] = useState(false);
  const fade = useMizTransition(transitions.base);
  const press = useMizTransition(transitions.snappy);
  const whole = Math.trunc(amount);
  const decimals = Math.round(Math.abs(amount - whole) * 100);

  return (
    <section
      className={cn('relative isolate flex min-w-0 flex-col gap-[18px] overflow-hidden rounded-[20px] p-6 text-white shadow-[0_12px_28px_-8px_#1f4e6740]', className)}
      style={{ backgroundImage: 'linear-gradient(140.4deg, #1f4e67 0%, #2f769d 71.4%)' }}
      aria-label={typeof label === 'string' ? label : 'Balance'}
    >
      <span aria-hidden className="pointer-events-none absolute -top-[110px] left-[230px] -z-10 size-[260px] [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: glowBlue }} />
      <span aria-hidden className="pointer-events-none absolute left-[300px] top-[150px] -z-10 size-[160px] [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: glowYellow }} />

      <div className="flex items-center gap-2">
        <span className="text-[13px] font-medium leading-normal text-white/75">{label}</span>
        <span className="rounded-full bg-white/[0.14] px-2 py-0.5 text-[11px] font-medium leading-normal">{currency}</span>
        {hideable && (
          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-pressed={hidden}
            aria-label={hidden ? 'Show balance' : 'Hide balance'}
            className="focus-ring ms-auto inline-flex size-7 items-center justify-center rounded-md text-white/75 transition-colors hover:bg-white/10 hover:text-white"
          >
            {hidden ? <EyeSlash size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={hidden ? 'hidden' : 'shown'}
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={fade}
          className="flex items-baseline gap-1.5 whitespace-nowrap leading-normal"
        >
          {hidden ? (
            <span className="text-[40px] font-semibold tracking-[-0.8px]">••••••</span>
          ) : (
            <>
              <span className="text-[40px] font-semibold tracking-[-0.8px]">
                <NumberFlow value={whole} locales={locale} />
              </span>
              <span className="text-[18px] font-medium text-white/70">
                .{String(decimals).padStart(2, '0')} {currency}
              </span>
            </>
          )}
        </motion.p>
      </AnimatePresence>

      {note && <p className="-mt-2 text-[13px] leading-normal text-white/75">{note}</p>}

      {facts.length > 0 && (
        <dl className="flex flex-wrap gap-x-3.5 gap-y-2 leading-normal">
          {facts.map((f, i) => (
            <div key={i} className="flex flex-col gap-0.5">
              <dt className="text-[12px] text-white/65">{f.label}</dt>
              <dd className="text-[14px] font-semibold">{hidden && i === 0 ? '••••' : f.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {actions.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2.5">
          {actions.map((a, i) => {
            const variant = a.variant ?? (i === 0 ? 'primary' : 'glass');
            const glass = variant === 'glass';
            return (
              <motion.button
                key={i}
                type="button"
                onClick={a.onClick}
                whileTap={{ scale: 0.97 }}
                transition={press}
                className={cn(
                  'focus-ring inline-flex items-center gap-2 rounded-[10px] px-[18px] py-2.5 text-[14px] leading-normal transition-colors [&>svg]:size-[18px]',
                  glass && 'border border-white/25 bg-white/[0.12] font-medium text-white hover:bg-white/20',
                  variant === 'primary' && 'bg-white font-semibold text-[#1F4E67] hover:bg-[#EBF4F9]',
                  variant === 'accent' && 'flex-1 justify-center bg-secondary-500 font-medium text-[#183B4E] hover:bg-secondary-400',
                )}
              >
                {a.icon}
                {a.label}
              </motion.button>
            );
          })}
        </div>
      )}
    </section>
  );
}

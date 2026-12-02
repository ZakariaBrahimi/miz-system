import NumberFlow from '@number-flow/react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeSlash, Wallet3 } from '../icons';
import { useState } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: top bar green wallet pill ("540893.10 DA").
 * Improvements: digits roll when the balance changes (NumberFlow), thousands separators,
 * hide/show toggle with blur (as in the app), tabular numbers so the pill doesn't jitter.
 */
export interface BalancePillProps {
  amount: number;
  currency?: string;
  locale?: string;
  hidden?: boolean;
  onHiddenChange?: (hidden: boolean) => void;
  className?: string;
}

export function BalancePill({ amount, currency = 'DA', locale = 'fr-DZ', hidden, onHiddenChange, className }: BalancePillProps) {
  const [inner, setInner] = useState(false);
  const isHidden = hidden ?? inner;
  const fade = useMizTransition(transitions.base);
  const toggle = () => {
    if (hidden === undefined) setInner(!isHidden);
    onHiddenChange?.(!isHidden);
  };
  return (
    <div className={cn('inline-flex h-9 items-center gap-2 rounded-full bg-success-500 ps-3 pe-1.5 text-sm font-medium text-white', className)}>
      <Wallet3 size={16} aria-hidden />
      <span className="relative tabular-nums" aria-live="polite">
        <motion.span animate={{ filter: isHidden ? 'blur(6px)' : 'blur(0px)', opacity: isHidden ? 0.6 : 1 }} transition={fade} aria-hidden={isHidden}>
          <NumberFlow value={amount} locales={locale} format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} suffix={` ${currency}`} />
        </motion.span>
        {isHidden && <span className="sr-only">Balance hidden</span>}
      </span>
      <button type="button" onClick={toggle} aria-label={isHidden ? 'Show balance' : 'Hide balance'} className="focus-ring inline-flex size-6 items-center justify-center rounded-full bg-white/15 hover:bg-white/25">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={String(isHidden)} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={fade}>
            {isHidden ? <Eye size={14} /> : <EyeSlash size={14} />}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

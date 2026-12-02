import { AnimatePresence, motion } from 'motion/react';
import { Notification } from '../icons';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { AnimatedIcon } from './AnimatedIcon';

/* Figma: notification (outline, off/on with red count). Improvement: bell shakes and the count pops when it increases. */
export interface NotificationBellProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  count?: number;
  tone?: 'onDark' | 'onLight';
}

export const NotificationBell = forwardRef<HTMLButtonElement, NotificationBellProps>(function NotificationBell({ count = 0, tone = 'onDark', className, ...props }, ref) {
  const pop = useMizTransition(transitions.bouncy);
  const label = count > 0 ? `Notifications, ${count} unread` : 'Notifications';
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      className={cn(
        'focus-ring relative inline-flex size-9 items-center justify-center rounded-md transition-colors',
        tone === 'onDark' ? 'bg-white/10 text-white hover:bg-white/20' : 'border border-border-default bg-bg-canvas text-text-default hover:bg-bg-subtle',
        className,
      )}
      {...props}
    >
      <AnimatedIcon animation="shake" trigger={count}>
        <Notification size={20} />
      </AnimatedIcon>
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={pop}
            className="absolute -end-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-error-500 px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-primary-600"
          >
            {count > 99 ? '99+' : count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
});

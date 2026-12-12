import { Tooltip as RadixTooltip } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/* Figma: partner "Tooltip". Improvement: 300ms open delay, fade + 4px slide, keyboard focus opens it. */
export const TooltipProvider = RadixTooltip.Provider;

export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delay?: number;
  className?: string;
}

export function Tooltip({ content, children, side = 'top', delay = 300, className }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const t = useMizTransition(transitions.fast);
  const offset = { top: { y: 4 }, bottom: { y: -4 }, left: { x: 4 }, right: { x: -4 } }[side];
  return (
    <RadixTooltip.Provider delayDuration={delay}>
      <RadixTooltip.Root open={open} onOpenChange={setOpen}>
        <RadixTooltip.Trigger asChild>{children}</RadixTooltip.Trigger>
        <AnimatePresence>
          {open && (
            <RadixTooltip.Portal forceMount>
              <RadixTooltip.Content side={side} sideOffset={6} asChild forceMount>
                <motion.div
                  initial={{ opacity: 0, ...offset }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, ...offset }}
                  transition={t}
                  className={cn('z-50 max-w-64 rounded-md bg-[#0f172a] px-2.5 ring-1 ring-white/10 py-1.5 text-sm text-white shadow-sm', className)}
                >
                  {content}
                  <RadixTooltip.Arrow className="fill-gray-900" width={10} height={5} />
                </motion.div>
              </RadixTooltip.Content>
            </RadixTooltip.Portal>
          )}
        </AnimatePresence>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}

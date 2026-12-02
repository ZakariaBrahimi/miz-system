import { Switch as RadixSwitch } from 'radix-ui';
import { motion } from 'motion/react';
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: Design System › switch (33×18; off Gray 200, on Primary 600).
 * Improvements: spring thumb that stretches while pressed, invisible 44px hit area, focus ring, label wiring.
 */
export interface SwitchProps extends ComponentPropsWithoutRef<typeof RadixSwitch.Root> {
  label?: ReactNode;
}

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  { label, className, id, checked, defaultChecked, onCheckedChange, ...props },
  ref,
) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const [inner, setInner] = useState(Boolean(defaultChecked));
  const on = checked ?? inner;
  const [pressed, setPressed] = useState(false);
  const spring = useMizTransition(transitions.snappy);

  const control = (
    <RadixSwitch.Root
      ref={ref}
      id={switchId}
      checked={on}
      onCheckedChange={(v) => {
        if (checked === undefined) setInner(v);
        onCheckedChange?.(v);
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      className={cn(
        'relative inline-flex h-[18px] w-[33px] shrink-0 items-center rounded-full p-[2px]',
        'bg-gray-200 transition-colors duration-[var(--miz-duration-base)] data-[state=checked]:bg-action-primary',
        'before:absolute before:-inset-x-1.5 before:-inset-y-[13px] before:content-[""]',
        'focus-ring disabled:cursor-not-allowed disabled:opacity-50',
        on ? 'justify-end' : 'justify-start',
        className,
      )}
      {...props}
    >
      <RadixSwitch.Thumb asChild>
        <motion.span layout transition={spring} className="block h-[14px] rounded-full bg-white shadow-xs" animate={{ width: pressed ? 18 : 14 }} />
      </RadixSwitch.Thumb>
    </RadixSwitch.Root>
  );
  if (!label) return control;
  return (
    <div className="flex items-center gap-3">
      {control}
      <label htmlFor={switchId} className="cursor-pointer text-md text-text-default">
        {label}
      </label>
    </div>
  );
});

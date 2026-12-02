import { Avatar as RadixAvatar } from 'radix-ui';
import { cn } from '../lib/cn';

/* Figma: Design System › avatar (initials / image, 40px; 30px in lists). Improvement: deterministic tint per name. */
const tints = ['bg-primary-100 text-primary-700', 'bg-secondary-100 text-secondary-800', 'bg-success-50 text-success-700', 'bg-warning-50 text-warning-700', 'bg-gray-100 text-gray-700'];

export interface AvatarProps {
  name: string;
  src?: string;
  size?: 24 | 30 | 32 | 40 | 48;
  className?: string;
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Avatar({ name, src, size = 40, className }: AvatarProps) {
  const tint = tints[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % tints.length];
  return (
    <RadixAvatar.Root className={cn('inline-flex shrink-0 overflow-hidden rounded-full align-middle select-none', className)} style={{ width: size, height: size }}>
      {src && <RadixAvatar.Image src={src} alt={name} className="size-full object-cover" />}
      <RadixAvatar.Fallback delayMs={src ? 300 : 0} className={cn('flex size-full items-center justify-center font-medium', tint)} style={{ fontSize: size * 0.38 }}>
        {initials(name)}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  );
}

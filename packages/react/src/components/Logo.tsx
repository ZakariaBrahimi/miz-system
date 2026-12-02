import svg from '../assets/mizaniya-logo.svg?raw';
import { cn } from '../lib/cn';

/*
 * Mizaniya Pay wordmark from Figma (navy "Mizaniya", yellow "Pay"). The navy parts use currentColor,
 * so `inverse` (white wordmark for the navy top bar) needs no second file.
 */
export function Logo({ inverse, height = 28, className }: { inverse?: boolean; height?: number; className?: string }) {
  return (
    <span
      role="img"
      aria-label="Mizaniya Pay"
      className={cn('inline-flex shrink-0 select-none [&>svg]:h-full [&>svg]:w-auto', inverse ? 'text-white' : 'text-primary-600', className)}
      style={{ height }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

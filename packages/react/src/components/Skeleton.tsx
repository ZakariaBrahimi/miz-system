import type { HTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/** Shimmering placeholder used instead of spinners for content (tables, cards, lists). */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn('animate-shimmer rounded-md', className)} {...props} />;
}

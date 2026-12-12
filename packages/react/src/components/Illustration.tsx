import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Small brand illustrations for empty, error and offline states. Drawn from tokens (primary tints
 * + the yellow accent), so they follow the theme and dark mode. Decorative: aria-hidden.
 */
export type IllustrationName = 'empty' | 'search' | 'link' | 'error' | 'offline' | 'qr' | 'users' | 'keys' | 'wallet';

const P = {
  tint: 'var(--miz-color-primary-50)',
  tint2: 'var(--miz-color-primary-100)',
  line: 'var(--miz-color-primary-500)',
  deep: 'var(--miz-color-primary-600)',
  card: 'var(--miz-semantic-bg-canvas)',
  muted: 'var(--miz-color-primary-200)',
  accent: 'var(--miz-color-secondary-500)',
  error: 'var(--miz-color-error-500)',
};

function Base({ children }: { children: ReactNode }) {
  return (
    <>
      <ellipse cx="100" cy="148" rx="62" ry="7" fill={P.tint2} />
      <circle cx="100" cy="80" r="62" fill={P.tint} />
      {children}
    </>
  );
}

const Spark = () => (
  <g stroke={P.accent} strokeWidth="5" strokeLinecap="round">
    <path d="M150 28l6-12" />
    <path d="M158 42l12-7" />
    <path d="M160 58h13" />
  </g>
);

const art: Record<IllustrationName, ReactNode> = {
  empty: (
    <Base>
      <path d="M58 72l42-20 42 20v46l-42 20-42-20z" fill={P.card} stroke={P.line} strokeWidth="4" strokeLinejoin="round" />
      <path d="M58 72l42 20 42-20M100 92v46" fill="none" stroke={P.line} strokeWidth="4" strokeLinejoin="round" />
      <path d="M79 62l42 20" stroke={P.muted} strokeWidth="4" strokeLinecap="round" />
      <Spark />
    </Base>
  ),
  search: (
    <Base>
      <rect x="54" y="46" width="70" height="86" rx="10" fill={P.card} stroke={P.line} strokeWidth="4" />
      <path d="M68 68h42M68 82h30M68 96h36" stroke={P.muted} strokeWidth="5" strokeLinecap="round" />
      <circle cx="126" cy="104" r="20" fill={P.card} stroke={P.deep} strokeWidth="5" />
      <path d="M140 118l16 16" stroke={P.deep} strokeWidth="7" strokeLinecap="round" />
    </Base>
  ),
  link: (
    <Base>
      <rect x="62" y="34" width="76" height="102" rx="14" fill={P.card} stroke={P.deep} strokeWidth="4" />
      <path d="M90 74l-6 6a10 10 0 0014 14l6-6M110 86l6-6a10 10 0 00-14-14l-6 6M94 90l12-12" fill="none" stroke={P.line} strokeWidth="5" strokeLinecap="round" />
      <path d="M78 108h44M78 120h30" stroke={P.muted} strokeWidth="5" strokeLinecap="round" />
      <Spark />
    </Base>
  ),
  error: (
    <Base>
      <rect x="46" y="48" width="108" height="72" rx="8" fill={P.card} stroke={P.deep} strokeWidth="4" />
      <path d="M38 128h124" stroke={P.deep} strokeWidth="6" strokeLinecap="round" />
      <path d="M100 64l22 38H78z" fill={P.accent} stroke={P.deep} strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 78v12" stroke={P.deep} strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="96" r="2.5" fill={P.deep} />
    </Base>
  ),
  offline: (
    <Base>
      <path d="M66 118a24 24 0 01-2-48 34 34 0 0164-8 26 26 0 018 56z" fill={P.card} stroke={P.line} strokeWidth="4" strokeLinejoin="round" />
      <path d="M88 84l24 24M112 84l-24 24" stroke={P.error} strokeWidth="6" strokeLinecap="round" />
    </Base>
  ),
  qr: (
    <Base>
      <rect x="58" y="40" width="84" height="84" rx="12" fill={P.card} stroke={P.deep} strokeWidth="4" />
      {[
        [70, 52],
        [110, 52],
        [70, 92],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <rect x={x} y={y} width="20" height="20" rx="5" fill="none" stroke={P.accent} strokeWidth="4" />
          <rect x={x! + 6} y={y! + 6} width="8" height="8" rx="2" fill={P.deep} />
        </g>
      ))}
      <path d="M110 96h6M122 96h8M110 108h12M128 106v12" stroke={P.line} strokeWidth="5" strokeLinecap="round" />
    </Base>
  ),
  users: (
    <Base>
      <circle cx="84" cy="74" r="16" fill={P.card} stroke={P.deep} strokeWidth="4" />
      <path d="M56 126a28 28 0 0156 0z" fill={P.card} stroke={P.deep} strokeWidth="4" strokeLinejoin="round" />
      <circle cx="124" cy="80" r="12" fill={P.muted} />
      <path d="M104 126a20 20 0 0140 0z" fill={P.muted} />
      <circle cx="140" cy="54" r="11" fill={P.accent} />
      <path d="M140 49v10M135 54h10" stroke={P.deep} strokeWidth="3" strokeLinecap="round" />
    </Base>
  ),
  keys: (
    <Base>
      <circle cx="82" cy="80" r="24" fill={P.card} stroke={P.deep} strokeWidth="5" />
      <circle cx="82" cy="80" r="8" fill={P.accent} />
      <path d="M104 80h46M132 80v16M144 80v10" stroke={P.deep} strokeWidth="7" strokeLinecap="round" />
    </Base>
  ),
  wallet: (
    <Base>
      <rect x="50" y="56" width="100" height="72" rx="12" fill={P.card} stroke={P.deep} strokeWidth="4" />
      <path d="M62 56l60-20 8 20" fill="none" stroke={P.line} strokeWidth="4" strokeLinejoin="round" />
      <rect x="118" y="80" width="32" height="24" rx="8" fill={P.tint2} stroke={P.deep} strokeWidth="4" />
      <circle cx="130" cy="92" r="4" fill={P.accent} />
    </Base>
  ),
};

export function Illustration({ name, size = 160, className }: { name: IllustrationName; size?: number; className?: string }) {
  const t = useMizTransition(transitions.gentle);
  return (
    <motion.svg
      viewBox="0 0 200 160"
      width={size}
      height={(size * 160) / 200}
      aria-hidden
      focusable="false"
      className={cn('shrink-0', className)}
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={t}
    >
      {art[name]}
    </motion.svg>
  );
}

export interface PageStateProps {
  illustration: IllustrationName;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** `page` fills the content area (Figma "Failed To Load"); `inline` sits inside a card. */
  size?: 'page' | 'inline';
  className?: string;
}

/** Illustrated empty / error / offline state. Use `role="alert"` content for errors via `tone`. */
export function PageState({ illustration, title, description, action, size = 'page', className }: PageStateProps) {
  const t = useMizTransition(transitions.slow);
  const isError = illustration === 'error' || illustration === 'offline';
  return (
    <motion.div
      role={isError ? 'alert' : undefined}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={t}
      className={cn('flex flex-col items-center text-center leading-normal', size === 'page' ? 'px-6 py-16 md:py-24' : 'px-6 py-10', className)}
    >
      <Illustration name={illustration} size={size === 'page' ? 220 : 150} />
      <p className={cn('mt-5 font-semibold text-gray-900', size === 'page' ? 'text-[22px]' : 'text-[16px]')}>{title}</p>
      {description && <p className={cn('mt-1.5 max-w-md text-gray-500', size === 'page' ? 'text-[15px]' : 'text-[13px]')}>{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </motion.div>
  );
}

import type { ReactNode } from 'react';
import summaryWave from '../assets/summary-wave.svg?raw';
import { ArrowLeft } from '../icons';
import { cn } from '../lib/cn';

/*
 * Figma: "V-TPE header" + "QR code header" (8951:227634, 8996:415697): the dark brand gradient
 * card with a back arrow + breadcrumb, a status chip, a 26px title with an optional leading QR
 * thumbnail and type chip, a subtitle, glass Edit + red Disable actions, and a #2d4c60 facts grid
 * (3 per row, icon + label + value).
 * Improvements: breadcrumb is a real <nav>, facts are a <dl> that reflows 1 → 2 → 3 columns, and
 * any fact value can be interactive (copy buttons etc.).
 */
export interface DetailHeroFact {
  icon?: ReactNode;
  label: ReactNode;
  value: ReactNode;
}

export interface DetailHeroProps {
  breadcrumb?: { label: ReactNode; href?: string; onClick?: () => void }[];
  onBack?: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small chip after the title, e.g. "Static". */
  tag?: ReactNode;
  /** Element before the title, e.g. a tiny QR. */
  leading?: ReactNode;
  status?: { label: ReactNode; tone: 'success' | 'error' | 'warning' | 'neutral' };
  actions?: ReactNode;
  facts?: DetailHeroFact[];
  className?: string;
}

const statusTone = {
  success: 'border-[#86efac59] bg-[#3d94565c] text-[#4ade80]',
  error: 'border-[#fca5a559] bg-[#cc09125c] text-[#fca5a5]',
  warning: 'border-[#fcd34d59] bg-[#f790095c] text-[#fcd34d]',
  neutral: 'border-white/20 bg-white/10 text-white/80',
};

export function DetailHero({ breadcrumb = [], onBack, title, subtitle, tag, leading, status, actions, facts = [], className }: DetailHeroProps) {
  return (
    <section className={cn('relative isolate overflow-hidden rounded-[16px] bg-[linear-gradient(73.7deg,#183345_0%,#3b7eab_100%)] p-3 text-white sm:p-3.5', className)}>
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-80 [&>svg]:size-full" dangerouslySetInnerHTML={{ __html: summaryWave }} />
      <div className="flex flex-wrap items-center gap-2 px-1 pt-0.5">
        {(onBack || breadcrumb.length > 0) && (
          <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-2 text-[12px] leading-normal">
            {onBack && (
              <button type="button" onClick={onBack} aria-label="Back" className="focus-ring -ms-1 inline-flex size-6 items-center justify-center rounded-md hover:bg-white/10">
                <ArrowLeft size={16} className="rtl:rotate-180" />
              </button>
            )}
            <ol className="flex min-w-0 items-center gap-1.5">
              {breadcrumb.map((b, i) => {
                const last = i === breadcrumb.length - 1;
                return (
                  <li key={i} className="flex min-w-0 items-center gap-1.5">
                    {b.href || b.onClick ? (
                      <a href={b.href} onClick={b.onClick} className="focus-ring truncate rounded text-white/80 hover:text-white">
                        {b.label}
                      </a>
                    ) : (
                      <span aria-current={last ? 'page' : undefined} className={cn('truncate', last ? 'font-medium' : 'text-white/80')}>
                        {b.label}
                      </span>
                    )}
                    {!last && <span aria-hidden className="text-white/50">/</span>}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
        {status && (
          <span className={cn('ms-auto inline-flex items-center gap-1 rounded-full border px-1.5 py-px text-[10px] font-medium leading-normal', statusTone[status.tone])}>
            <span aria-hidden className="size-1 rounded-full bg-current" />
            {status.label}
          </span>
        )}
      </div>
      <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-3 px-1 pb-3">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {leading}
          <div className="min-w-0 leading-normal">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[22px] font-semibold sm:text-[26px]">{title}</h1>
              {tag && <span className="rounded-full bg-white/90 px-2 py-px text-[9px] font-semibold text-primary-700">{tag}</span>}
            </div>
            {subtitle && <p className="text-[13px] text-white/85">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {facts.length > 0 && (
        <dl className="grid grid-cols-1 overflow-hidden rounded-[10px] bg-[#2d4c60] sm:grid-cols-2 lg:grid-cols-3">
          {facts.map((f, i) => (
            <div key={i} className="flex min-w-0 items-center gap-3 border-white/10 px-3.5 py-3 [&:not(:last-child)]:border-b sm:[&:nth-child(odd)]:border-e lg:border-e lg:[&:nth-child(3n)]:border-e-0">
              {f.icon && <span className="shrink-0 text-white/85 [&>svg]:size-[18px]">{f.icon}</span>}
              <div className="min-w-0 leading-normal">
                <dt className="text-[12px] text-white/80">{f.label}</dt>
                <dd className="truncate text-[14px] font-medium">{f.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/** Glass "Edit" and solid red "Disable" buttons used on the hero. */
export function HeroButton({ tone = 'glass', icon, children, onClick }: { tone?: 'glass' | 'danger' | 'light'; icon?: ReactNode; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'focus-ring inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-[13px] font-medium leading-normal transition-colors [&>svg]:size-4',
        tone === 'glass' && 'border border-white/30 bg-white/10 text-white hover:bg-white/20',
        tone === 'danger' && 'bg-error-500 text-white hover:bg-error-700',
        tone === 'light' && 'bg-white text-primary-700 hover:bg-white/90',
      )}
    >
      {icon}
      {children}
    </button>
  );
}

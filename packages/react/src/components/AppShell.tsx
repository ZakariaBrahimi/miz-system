import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

/** Dashboard frame: top bar, sidebar, scrollable content (Figma: 1440 × 886 partner screens). */
export function AppShell({ topBar, sidebar, children, className }: { topBar: ReactNode; sidebar: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex h-screen flex-col bg-bg-canvas', className)}>
      {topBar}
      <div className="flex min-h-0 flex-1">
        {sidebar}
        <main className="min-w-0 flex-1 overflow-y-auto px-6 py-6 lg:px-[42px]">{children}</main>
      </div>
    </div>
  );
}

/** Page title block (Figma "Section Header": 18px title + subtitle, primary action on the right). */
export function PageHeader({ title, description, actions, className }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <h1 className="text-xl font-[var(--miz-font-weight-strong)] text-text-strong">{title}</h1>
        {description && <p className="mt-1 text-lg text-text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

import type { Meta, StoryObj } from '@storybook/react-vite';
import { motion } from 'motion/react';
import { useState } from 'react';
import { themes, tokens } from '@miz/tokens';
import { Button } from '../components/Button';
import { transitions } from '../motion';

const meta: Meta = { title: 'Foundations', parameters: { layout: 'padded' } };
export default meta;

function Swatch({ name, hex }: { name: string; hex: string }) {
  return (
    <div className="flex w-[84px] flex-col gap-1">
      <div className="h-14 rounded-md border border-black/5" style={{ background: hex }} />
      <span className="text-xs font-medium text-text-default">{name}</span>
      <span className="text-xs text-text-muted uppercase">{hex}</span>
    </div>
  );
}

export const Colors: StoryObj = {
  render: () => (
    <div className="flex flex-col gap-8">
      {Object.entries(tokens.color)
        .filter(([, v]) => typeof v === 'object')
        .map(([scale, steps]) => (
          <section key={scale}>
            <h3 className="mb-3 text-lg font-[var(--miz-font-weight-strong)] capitalize">{scale}</h3>
            <div className="flex flex-wrap gap-3">
              {Object.entries(steps as Record<string, string>).map(([k, hex]) => (
                <Swatch key={k} name={k} hex={hex} />
              ))}
            </div>
          </section>
        ))}
      <p className="max-w-xl text-sm text-text-muted">
        Fixes vs. Figma: Primary 700 is now <code>#1C455A</code> (Figma's <code>#235976</code> was lighter than 600); Primary 50 uses the app value; success/error/warning 700
        were added so status text passes WCAG AA. See docs/design-decisions.md.
      </p>
    </div>
  ),
};

export const Typography: StoryObj = {
  render: (_, ctx) => {
    const theme = themes[(ctx.globals.theme as 'app' | 'partner') ?? 'partner'];
    return (
      <div className="flex flex-col gap-4">
        {Object.entries(theme.typography).map(([name, t]) => (
          <div key={name} className="flex items-baseline gap-6 border-b border-gray-100 pb-3">
            <code className="w-20 shrink-0 text-xs text-text-muted">{name}</code>
            <span style={{ fontSize: t.fontSize, lineHeight: t.lineHeight, fontWeight: t.fontWeight }}>Mizaniya Pay · ميزانية باي</span>
            <span className="ms-auto shrink-0 text-xs text-text-muted">
              {t.fontSize}/{t.lineHeight} · {t.fontWeight}
            </span>
          </div>
        ))}
      </div>
    );
  },
};

export const SpacingRadiusShadow: StoryObj = {
  name: 'Spacing, radius & shadow',
  render: () => (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end gap-4">
        {Object.entries(tokens.spacing).map(([k, v]) => (
          <div key={k} className="flex flex-col items-center gap-1 text-xs text-text-muted">
            <div className="bg-primary-400" style={{ width: v, height: v }} />
            {k} · {v}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-4">
        {Object.entries(tokens.radius).map(([k, v]) => (
          <div key={k} className="flex size-20 items-center justify-center border border-border-strong bg-bg-subtle text-xs" style={{ borderRadius: v }}>
            {k}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-6 p-4">
        {['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg'].map((cls) => (
          <div key={cls} className={`flex size-24 items-center justify-center rounded-lg bg-white text-xs ${cls}`}>
            {cls}
          </div>
        ))}
      </div>
    </div>
  ),
};

function MotionDemo() {
  const [on, setOn] = useState(false);
  const rows = [
    ['fast · 120ms', transitions.fast],
    ['base · 200ms', transitions.base],
    ['slow · 320ms', transitions.slow],
    ['spring · snappy', transitions.snappy],
    ['spring · gentle', transitions.gentle],
    ['spring · bouncy', transitions.bouncy],
  ] as const;
  return (
    <div className="flex w-[560px] flex-col gap-4">
      <Button onClick={() => setOn((v) => !v)}>Play</Button>
      {rows.map(([label, t]) => (
        <div key={label} className="flex items-center gap-4">
          <code className="w-32 shrink-0 text-xs text-text-muted">{label}</code>
          <div className="relative h-8 flex-1 rounded-md bg-bg-subtle">
            <motion.div className="absolute top-1 size-6 rounded-md bg-action-primary" animate={{ left: on ? 'calc(100% - 28px)' : 4 }} transition={t} />
          </div>
        </div>
      ))}
      <p className="text-sm text-text-muted">All durations drop to 0 when the OS "reduce motion" setting is on.</p>
    </div>
  );
}
export const Motion: StoryObj = { render: () => <MotionDemo /> };

import { Controls, Description, Primary, Source, Stories, Subtitle, Title } from '@storybook/addon-docs/blocks';
import { useOf } from '@storybook/addon-docs/blocks';
import { useState, type ReactNode } from 'react';
import { byId, figmaUrl, type Status } from './catalog';
import { flutterSource, reactSource } from './sources';

const statusStyle: Record<Status, { background: string; color: string }> = {
  stable: { background: '#E9F8EF', color: '#2B6B3E' },
  beta: { background: '#FEFDE6', color: '#635D03' },
  planned: { background: '#F1F5F9', color: '#475569' },
  'n/a': { background: '#F7F8F9', color: '#64748B' },
};

export function StatusPill({ status, label }: { status: Status; label?: string }) {
  return (
    <span style={{ ...statusStyle[status], borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>
      {label ? `${label} · ` : ''}
      {status === 'n/a' ? 'not needed' : status}
    </span>
  );
}

const INSTALL = `// package.json (once per project) — the private package is aliased to @miz/react
"dependencies": { "@miz/react": "npm:@zakariabrahimi/miz-react@^0.2.0" }

// .npmrc
@zakariabrahimi:registry=https://npm.pkg.github.com

// main.tsx
import '@miz/react/styles.css';   // and <html data-miz-theme="partner">`;

const FLUTTER_INSTALL = `# pubspec.yaml
dependencies:
  miz_design:
    git:
      url: git@github.com:ZakariaBrahimi/miz-system.git
      path: packages/flutter
      ref: flutter-v0.2.0

# main.dart
MaterialApp(theme: MizTheme.app(), …)`;

function Tabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode; hidden?: boolean }[] }) {
  const visible = tabs.filter((t) => !t.hidden);
  const [active, setActive] = useState(visible[0]?.id);
  return (
    <div style={{ margin: '24px 0' }}>
      <div role="tablist" style={{ display: 'flex', gap: 4, borderBottom: '1px solid #E2E8F0' }}>
        {visible.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            style={{
              padding: '10px 14px',
              border: 0,
              background: 'none',
              cursor: 'pointer',
              fontSize: 14,
              fontWeight: 500,
              color: active === t.id ? '#1F4E67' : '#64748B',
              borderBottom: `2px solid ${active === t.id ? '#1F4E67' : 'transparent'}`,
              marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{visible.find((t) => t.id === active)?.content}</div>
    </div>
  );
}

/**
 * Docs page for every component: live preview, then Install / Copy code / Flutter tabs fed by the
 * catalog (src/docs/catalog.ts), then props and all stories. Set `parameters.miz = '<catalog id>'`.
 */
export function MizDocsPage() {
  const { preparedMeta } = useOf('meta', ['meta']);
  const entry = byId(preparedMeta.parameters?.miz as string);
  if (!entry) {
    return (
      <>
        <Title />
        <Description />
        <Primary />
        <Controls />
        <Stories />
      </>
    );
  }
  const { react, flutter, figma } = entry;
  return (
    <>
      <Title />
      <Subtitle>{entry.description}</Subtitle>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', margin: '8px 0 16px' }}>
        <StatusPill status={react.status} label="React" />
        <StatusPill status={flutter.status} label="Flutter" />
        {figma?.app && (
          <a href={figmaUrl('app', figma.app)} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
            Figma (app) ↗
          </a>
        )}
        {figma?.partner && (
          <a href={figmaUrl('partner', figma.partner)} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
            Figma (partner) ↗
          </a>
        )}
      </div>
      <Primary />
      <Tabs
        tabs={[
          {
            id: 'use',
            label: 'Use (React)',
            hidden: !react.usage,
            content: (
              <>
                <Source code={react.usage ?? ''} language="tsx" dark />
                <p style={{ fontSize: 13, color: '#64748B' }}>Exports: {react.exports?.map((e) => <code key={e} style={{ marginInlineEnd: 6 }}>{e}</code>)}</p>
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: 13 }}>First-time setup</summary>
                  <Source code={INSTALL} language="bash" dark />
                </details>
              </>
            ),
          },
          {
            id: 'copy',
            label: 'Copy code (React)',
            hidden: !react.files?.length,
            content: (
              <>
                <p style={{ fontSize: 13, color: '#64748B' }}>
                  Paste into your project to own and customise it. It imports <code>../lib/cn</code>, <code>../motion</code> and <code>../icons</code> from this repo (<code>packages/react/src</code>).
                </p>
                {react.files?.map((f) => (
                  <div key={f}>
                    <p style={{ fontSize: 13, fontWeight: 600, margin: '16px 0 4px' }}>{f}</p>
                    <Source code={reactSource(f)} language="tsx" dark />
                  </div>
                ))}
              </>
            ),
          },
          {
            id: 'flutter',
            label: 'Flutter',
            hidden: !flutter.usage,
            content: (
              <>
                <p style={{ fontSize: 13, color: '#64748B' }}>Widgets: {flutter.widgets?.map((w) => <code key={w} style={{ marginInlineEnd: 6 }}>{w}</code>)}</p>
                <Source code={flutter.usage ?? ''} language="typescript" dark />
                <details>
                  <summary style={{ cursor: 'pointer', fontSize: 13 }}>First-time setup</summary>
                  <Source code={FLUTTER_INSTALL} language="yml" dark />
                </details>
                {flutter.files?.map((f) => (
                  <details key={f}>
                    <summary style={{ cursor: 'pointer', fontSize: 13, marginTop: 8 }}>Copy code: {f}</summary>
                    <Source code={flutterSource(f)} language="typescript" dark />
                  </details>
                ))}
              </>
            ),
          },
        ]}
      />
      <Controls />
      <Stories />
    </>
  );
}

import { catalog, figmaUrl, type Category } from './catalog';
import { StatusPill } from './DocsPage';

const order: Category[] = ['Actions', 'Forms', 'Data display', 'Money', 'Navigation', 'Overlays', 'Feedback', 'Layout', 'Brand'];

/** Which component exists on which platform — generated from the catalog. */
export function StatusMatrix() {
  const count = (k: 'react' | 'flutter') => catalog.filter((c) => c[k].status === 'stable').length;
  const cell: React.CSSProperties = { padding: '10px 12px', borderBottom: '1px solid #F1F5F9', fontSize: 14, verticalAlign: 'top' };
  return (
    <div>
      <p style={{ fontSize: 14 }}>
        <strong>{count('react')}</strong> React and <strong>{count('flutter')}</strong> Flutter components are stable. "Not needed" means the pattern belongs to the other product only.
      </p>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ textAlign: 'start', background: '#FBFBFB' }}>
            {['Component', 'React (partner)', 'Flutter (app)', 'Figma'].map((h) => (
              <th key={h} style={{ ...cell, textAlign: 'start', fontWeight: 600 }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {order.flatMap((cat) => {
            const rows = catalog.filter((c) => c.category === cat);
            if (!rows.length) return [];
            return [
              <tr key={cat}>
                <td colSpan={4} style={{ ...cell, fontSize: 12, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', paddingTop: 20 }}>
                  {cat}
                </td>
              </tr>,
              ...rows.map((c) => (
                <tr key={c.id}>
                  <td style={cell}>
                    <strong>{c.name}</strong>
                    <div style={{ color: '#64748B', fontSize: 13 }}>{c.description}</div>
                  </td>
                  <td style={cell}>
                    <StatusPill status={c.react.status} />
                    {c.react.exports && <div style={{ fontSize: 12, marginTop: 4 }}><code>{c.react.exports.join(', ')}</code></div>}
                  </td>
                  <td style={cell}>
                    <StatusPill status={c.flutter.status} />
                    {c.flutter.widgets && <div style={{ fontSize: 12, marginTop: 4 }}><code>{c.flutter.widgets.join(', ')}</code></div>}
                  </td>
                  <td style={{ ...cell, fontSize: 12, whiteSpace: 'nowrap' }}>
                    {c.figma?.app && <div><a href={figmaUrl('app', c.figma.app)} target="_blank" rel="noreferrer">App ↗</a></div>}
                    {c.figma?.partner && <div><a href={figmaUrl('partner', c.figma.partner)} target="_blank" rel="noreferrer">Partner ↗</a></div>}
                  </td>
                </tr>
              )),
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}

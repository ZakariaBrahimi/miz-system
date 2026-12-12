import { motion } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { cn } from '../lib/cn';
import { useMizTransition } from '../motion';

/*
 * Figma: "V-TPE · QR · Received per day card" (9310:266055): seven Primary 500 columns with
 * rounded tops, value labels above (52.4k), the best day in the yellow accent, 3 gridlines with
 * 11px Gray labels, dates under the axis.
 * Improvements: bars grow in (staggered), hover / arrow keys focus a bar and show its exact value,
 * the best bar is also marked in text for screen readers, and a hidden table carries the data.
 */
export interface BarDatum {
  label: string;
  value: number;
  /** Longer label for screen readers / tooltip, e.g. "5 December". */
  fullLabel?: string;
}

export interface BarChartProps {
  data: BarDatum[];
  height?: number;
  /** Highlight the highest bar with the accent colour (default true). */
  highlightMax?: boolean;
  formatValue?: (v: number) => string;
  formatTick?: (v: number) => string;
  label: string;
  className?: string;
}

const compact = (v: number) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(v).toLowerCase();

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

export function BarChart({ data, height = 240, highlightMax = true, formatValue = (v) => `${v.toLocaleString('en-US')} DA`, formatTick = compact, label, className }: BarChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const grow = useMizTransition({ type: 'spring', stiffness: 220, damping: 26 });
  const max = niceMax(Math.max(1, ...data.map((d) => d.value)));
  const best = data.reduce((b, d, i) => (d.value > (data[b]?.value ?? -1) ? i : b), 0);
  const ticks = [0, 0.5, 1];
  const plotH = height - 28;

  const onKey = (e: KeyboardEvent) => {
    const cur = active ?? -1;
    if (e.key === 'ArrowRight') setActive(Math.min(data.length - 1, cur + 1));
    else if (e.key === 'ArrowLeft') setActive(Math.max(0, cur < 0 ? data.length - 1 : cur - 1));
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };

  return (
    <div className={cn('relative w-full', className)}>
      <div
        role="img"
        aria-label={`${label}. Best day ${data[best]?.fullLabel ?? data[best]?.label}: ${formatValue(data[best]?.value ?? 0)}. Use arrow keys to read each day.`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="focus-ring relative flex rounded-md"
        style={{ height }}
      >
        <div className="relative w-10 shrink-0" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute start-0 -translate-y-1/2 text-[11px] leading-none text-gray-400" style={{ top: plotH - t * plotH }}>
              {formatTick(t * max)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {ticks.map((t) => (
            <div key={t} aria-hidden className="absolute inset-x-0 border-t border-(--miz-dash-chart-grid)" style={{ top: plotH - t * plotH }} />
          ))}
          <div className="absolute inset-x-0 top-0 flex items-end justify-around gap-2" style={{ height: plotH }}>
            {data.map((d, i) => {
              const h = (d.value / max) * plotH;
              const isBest = highlightMax && i === best;
              const dim = active !== null && active !== i;
              return (
                <div key={d.label} className="relative flex h-full flex-1 items-end justify-center" onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                  <motion.span
                    aria-hidden
                    className={cn('absolute text-[11px] font-medium leading-none', isBest ? 'text-gray-900' : 'text-gray-700', active === i && 'text-primary-600')}
                    initial={{ opacity: 0, bottom: 0 }}
                    animate={{ opacity: dim ? 0.4 : 1, bottom: h + 6 }}
                    transition={{ ...grow, delay: (grow as { duration?: number }).duration === 0 ? 0 : i * 0.05 }}
                  >
                    {active === i ? formatValue(d.value) : formatTick(d.value)}
                  </motion.span>
                  <motion.div
                    className={cn('w-full max-w-11 rounded-t-[6px]', isBest ? 'bg-secondary-500' : 'bg-primary-500')}
                    initial={{ height: 0 }}
                    animate={{ height: h, opacity: dim ? 0.45 : 1 }}
                    transition={{ ...grow, delay: (grow as { duration?: number }).duration === 0 ? 0 : i * 0.05 }}
                  />
                </div>
              );
            })}
          </div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 flex justify-around gap-2">
            {data.map((d, i) => (
              <span key={d.label} className={cn('flex-1 text-center text-[11px] leading-none text-gray-500', active === i && 'font-medium text-gray-900')}>
                {d.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <span className="sr-only" role="status">
        {active !== null && data[active] ? `${data[active].fullLabel ?? data[active].label}: ${formatValue(data[active].value)}` : ''}
      </span>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.fullLabel ?? d.label}</th>
              <td>{formatValue(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

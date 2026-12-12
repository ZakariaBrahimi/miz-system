import { Popover } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { ArrowDown2, ArrowLeft2, ArrowRight2, Calendar } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

/*
 * Figma: "Date range picker" (8993:192754, 6 variants) + "Date filter button" (8993:193236).
 * 44px trigger ("All Time" / "10/09/2025 - 15/09/2025" / with a "Last 3 Days" chip), a 150px
 * presets column, two months side by side with month + year pickers, Primary 100 range band,
 * today outlined in Primary 700, selected days filled Primary 600, Reset + Confirm.
 * Improvements: picking is two clicks (start, end) with a live hover preview, presets apply in one
 * click, the selection is only committed on Confirm (Escape / click-away cancels), full keyboard
 * support (arrows, Page Up/Down for months, Home/End for the week, Enter to pick), each day has a
 * full spoken date, a single-month layout on small screens, and "Last week" appeared twice in Figma
 * so the presets were de-duplicated.
 */
export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface DateRangePreset {
  id: string;
  label: string;
  /** Return null/null for "All time". */
  range: (today: Date) => DateRange;
}

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
const same = (a: Date | null, b: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const before = (a: Date, b: Date) => day(a).getTime() < day(b).getTime();
const pad = (n: number) => String(n).padStart(2, '0');
export const formatDay = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

export const defaultPresets: DateRangePreset[] = [
  { id: 'all', label: 'All time', range: () => ({ from: null, to: null }) },
  { id: 'today', label: 'Today', range: (t) => ({ from: t, to: t }) },
  { id: 'yesterday', label: 'Yesterday', range: (t) => ({ from: addDays(t, -1), to: addDays(t, -1) }) },
  { id: 'today-yesterday', label: 'Today and yesterday', range: (t) => ({ from: addDays(t, -1), to: t }) },
  { id: 'last-3', label: 'Last 3 days', range: (t) => ({ from: addDays(t, -2), to: t }) },
  { id: 'last-7', label: 'Last 7 days', range: (t) => ({ from: addDays(t, -6), to: t }) },
  { id: 'last-30', label: 'Last 30 days', range: (t) => ({ from: addDays(t, -29), to: t }) },
  { id: 'this-month', label: 'This month', range: (t) => ({ from: new Date(t.getFullYear(), t.getMonth(), 1), to: t }) },
  { id: 'last-month', label: 'Last month', range: (t) => ({ from: new Date(t.getFullYear(), t.getMonth() - 1, 1), to: new Date(t.getFullYear(), t.getMonth(), 0) }) },
  { id: 'last-year', label: 'Last year', range: (t) => ({ from: new Date(t.getFullYear() - 1, 0, 1), to: new Date(t.getFullYear() - 1, 11, 31) }) },
];

export interface DateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  /** Called on Confirm (or when a preset is confirmed). `presetId` is set when a preset was used. */
  onValueChange?: (range: DateRange, presetId?: string) => void;
  presets?: DateRangePreset[];
  /** Label shown when the range is empty. */
  placeholder?: string;
  /** Show the preset name as a chip next to the dates (Figma variant 6). */
  showPresetChip?: boolean;
  /** For tests/stories: what "today" is. */
  today?: Date;
  /** Week starts on Sunday in Figma. */
  weekStartsOn?: 0 | 1 | 6;
  locale?: string;
  align?: 'start' | 'end';
  className?: string;
}

export function DateRangePicker({
  value,
  defaultValue = { from: null, to: null },
  onValueChange,
  presets = defaultPresets,
  placeholder = 'All time',
  showPresetChip = true,
  today: todayProp,
  weekStartsOn = 0,
  locale = 'en-US',
  align = 'end',
  className,
}: DateRangePickerProps) {
  const today = useMemo(() => day(todayProp ?? new Date()), [todayProp]);
  const [inner, setInner] = useState<{ range: DateRange; preset?: string }>({ range: defaultValue });
  const committed = value ? { range: value, preset: inner.preset } : inner;
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>(committed.range);
  const [draftPreset, setDraftPreset] = useState<string | undefined>(committed.preset);
  const [hover, setHover] = useState<Date | null>(null);
  const [month, setMonth] = useState(() => addMonths(committed.range.from ?? today, 0));
  const [focus, setFocus] = useState<Date>(committed.range.from ?? today);
  const pop = useMizTransition(transitions.fast);

  const onOpenChange = (next: boolean) => {
    if (next) {
      setDraft(committed.range);
      setDraftPreset(committed.preset);
      const start = committed.range.from ?? today;
      setMonth(addMonths(start, 0));
      setFocus(start);
    }
    setOpen(next);
  };

  const presetLabel = presets.find((p) => p.id === committed.preset)?.label;
  const { from, to } = committed.range;
  const triggerText = from && to ? (same(from, to) ? formatDay(from) : `${formatDay(from)} - ${formatDay(to)}`) : (presetLabel ?? placeholder);

  const pick = (d: Date) => {
    setDraftPreset(undefined);
    if (!draft.from || draft.to) setDraft({ from: d, to: null });
    else if (before(d, draft.from)) setDraft({ from: d, to: draft.from });
    else setDraft({ from: draft.from, to: d });
  };

  const applyPreset = (p: DateRangePreset) => {
    const r = p.range(today);
    setDraft(r);
    setDraftPreset(p.id);
    if (r.from) {
      setMonth(addMonths(r.to ?? r.from, r.from.getMonth() === (r.to ?? r.from).getMonth() ? 0 : -1));
      setFocus(r.from);
    }
  };

  const confirm = () => {
    const r = draft.from && !draft.to ? { from: draft.from, to: draft.from } : draft;
    if (!value) setInner({ range: r, preset: draftPreset });
    else setInner((s) => ({ ...s, preset: draftPreset }));
    onValueChange?.(r, draftPreset);
    setOpen(false);
  };

  const reset = () => {
    setDraft({ from: null, to: null });
    setDraftPreset(undefined);
  };

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger
        className={cn(
          'focus-ring inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-md border border-border-default bg-bg-canvas px-3 text-[14px] font-medium leading-6 text-(--miz-semantic-text-default) transition-colors hover:bg-gray-50',
          className,
        )}
      >
        {showPresetChip && presetLabel && from && <span className="rounded-[4px] bg-gray-50 px-1.5 text-[11px] leading-5 text-gray-700">{presetLabel}</span>}
        <Calendar size={16} aria-hidden />
        <span>{triggerText}</span>
      </Popover.Trigger>
      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content asChild forceMount align={align} sideOffset={6} collisionPadding={12}>
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={pop}
                className="z-50 flex max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-md border border-border-default bg-bg-canvas shadow-[0_0_12.85px_#76767640] sm:flex-row"
                aria-label="Choose a date range"
              >
                <ul className="flex shrink-0 gap-1 overflow-x-auto border-b border-border-default p-1.5 sm:w-[150px] sm:flex-col sm:justify-between sm:gap-0 sm:border-b-0 sm:border-e" aria-label="Presets">
                  {presets.map((p) => {
                    const on = draftPreset === p.id;
                    return (
                      <li key={p.id} className="shrink-0">
                        <button
                          type="button"
                          aria-pressed={on}
                          onClick={() => applyPreset(p)}
                          className={cn(
                            'focus-ring w-full whitespace-nowrap rounded-md px-2 py-1.5 text-start text-[12px] font-medium leading-5 transition-colors',
                            on ? 'bg-primary-50 text-primary-600' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                          )}
                        >
                          {p.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-col gap-5 px-4 py-5">
                  <div className="flex items-start gap-[42px]">
                    {[0, 1].map((k) => (
                      <MonthGrid
                        key={k}
                        className={k === 1 ? 'hidden md:flex' : undefined}
                        month={addMonths(month, k)}
                        onMonthChange={(m) => setMonth(addMonths(m, -k))}
                        prev={k === 0 ? () => setMonth(addMonths(month, -1)) : undefined}
                        next={() => setMonth(addMonths(month, 1))}
                        showNext={k === 1}
                        showNextMobile={k === 0}
                        draft={draft}
                        hover={hover}
                        setHover={setHover}
                        today={today}
                        focus={focus}
                        setFocus={(d) => {
                          setFocus(d);
                          const first = month;
                          const last = addMonths(month, 1);
                          if (before(d, first)) setMonth(addMonths(d, 0));
                          else if (d.getFullYear() * 12 + d.getMonth() > last.getFullYear() * 12 + last.getMonth()) setMonth(addMonths(d, -1));
                        }}
                        onPick={pick}
                        weekStartsOn={weekStartsOn}
                        locale={locale}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12px] text-gray-500" aria-live="polite">
                      {draft.from ? (draft.to ? `${formatDay(draft.from)} – ${formatDay(draft.to)}` : `${formatDay(draft.from)} – pick an end date`) : 'No dates selected'}
                    </p>
                    <div className="flex gap-3">
                      <button type="button" onClick={reset} className="focus-ring h-11 rounded-md border border-border-default bg-bg-canvas px-3 text-[14px] font-medium leading-6 text-(--miz-semantic-text-default) hover:bg-gray-50">
                        Reset
                      </button>
                      <button type="button" onClick={confirm} className="focus-ring h-11 min-w-[94px] rounded-md bg-primary-600 px-3 text-[14px] font-medium leading-6 text-white hover:bg-primary-700">
                        Confirm
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}

interface MonthGridProps {
  month: Date;
  onMonthChange: (m: Date) => void;
  prev?: () => void;
  next: () => void;
  showNext: boolean;
  showNextMobile: boolean;
  draft: DateRange;
  hover: Date | null;
  setHover: (d: Date | null) => void;
  today: Date;
  focus: Date;
  setFocus: (d: Date) => void;
  onPick: (d: Date) => void;
  weekStartsOn: number;
  locale: string;
  className?: string;
}

function MonthGrid({ month, onMonthChange, prev, next, showNext, showNextMobile, draft, hover, setHover, today, focus, setFocus, onPick, weekStartsOn, locale, className }: MonthGridProps) {
  const refs = useRef(new Map<number, HTMLButtonElement>());
  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(2024, i, 1))), [locale]);
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 8, 1 + ((i + weekStartsOn) % 7)))), [locale, weekStartsOn]);
  const full = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), [locale]);
  const years = useMemo(() => Array.from({ length: 12 }, (_, i) => today.getFullYear() - 10 + i), [today]);

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() - weekStartsOn + 7) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset));
  const weeks = Array.from({ length: Math.ceil((offset + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) }, (_, w) => cells.slice(w * 7, w * 7 + 7));

  const end = draft.to ?? (draft.from && hover ? hover : null);
  const lo = draft.from && end ? (before(end, draft.from) ? end : draft.from) : draft.from;
  const hi = draft.from && end ? (before(end, draft.from) ? draft.from : end) : null;
  const inRange = (d: Date) => !!lo && !!hi && !before(d, lo) && !before(hi, d);

  useEffect(() => {
    const el = refs.current.get(day(focus).getTime());
    if (el && el.ownerDocument.activeElement?.closest('[data-miz-calendar]')) el.focus();
  }, [focus]);

  const onKey = (e: KeyboardEvent, d: Date) => {
    const rtl = document.dir === 'rtl';
    const map: Record<string, Date> = {
      ArrowRight: addDays(d, rtl ? -1 : 1),
      ArrowLeft: addDays(d, rtl ? 1 : -1),
      ArrowDown: addDays(d, 7),
      ArrowUp: addDays(d, -7),
      PageDown: new Date(d.getFullYear(), d.getMonth() + 1, d.getDate()),
      PageUp: new Date(d.getFullYear(), d.getMonth() - 1, d.getDate()),
      Home: addDays(d, -((d.getDay() - weekStartsOn + 7) % 7)),
      End: addDays(d, 6 - ((d.getDay() - weekStartsOn + 7) % 7)),
    };
    const target = map[e.key];
    if (target) {
      e.preventDefault();
      setFocus(target);
    }
  };

  const select = 'focus-ring appearance-none rounded bg-transparent pe-6 ps-1 text-[14px] font-medium leading-5 tracking-[-0.28px] text-(--miz-dash-ink) hover:bg-gray-50';

  return (
    <div className={cn('flex w-[284px] flex-col gap-5', className)} data-miz-calendar>
      <div className="flex items-center justify-between">
        {prev ? (
          <button type="button" onClick={prev} aria-label="Previous month" className="focus-ring inline-flex size-5 items-center justify-center rounded rtl:rotate-180">
            <ArrowLeft2 size={20} />
          </button>
        ) : (
          <span className="size-5" />
        )}
        <div className="flex items-center gap-6">
          <label className="relative inline-flex items-center">
            <span className="sr-only">Month</span>
            <select className={select} value={month.getMonth()} onChange={(e) => onMonthChange(new Date(month.getFullYear(), Number(e.target.value), 1))}>
              {monthNames.map((m, i) => (
                <option key={i} value={i}>
                  {m}
                </option>
              ))}
            </select>
            <ArrowDown2 size={16} className="pointer-events-none absolute end-1" aria-hidden />
          </label>
          <label className="relative inline-flex items-center">
            <span className="sr-only">Year</span>
            <select className={select} value={month.getFullYear()} onChange={(e) => onMonthChange(new Date(Number(e.target.value), month.getMonth(), 1))}>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <ArrowDown2 size={16} className="pointer-events-none absolute end-1" aria-hidden />
          </label>
        </div>
        {showNext || showNextMobile ? (
          <button type="button" onClick={next} aria-label="Next month" className={cn('focus-ring inline-flex size-5 items-center justify-center rounded rtl:rotate-180', !showNext && 'md:invisible')}>
            <ArrowRight2 size={20} />
          </button>
        ) : (
          <span className="size-5" />
        )}
      </div>
      <table role="grid" className="w-full border-collapse" aria-label={new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month)} onMouseLeave={() => setHover(null)}>
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w} scope="col" className="w-8 pb-[15px] text-center text-[12px] font-medium leading-5 text-gray-400">
                {w}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((d, di) => {
                const outside = d.getMonth() !== month.getMonth();
                const isStart = same(d, lo);
                const isEnd = same(d, hi);
                const band = inRange(d);
                const picked = isStart || isEnd;
                const tabbable = same(d, focus);
                return (
                  <td key={di} className="p-0 pb-[15px] text-center">
                    <div
                      className={cn(
                        'relative flex h-5 items-center justify-center',
                        band && !outside && 'bg-primary-100',
                        band && !outside && (isStart || di === 0) && 'rounded-s-[4px]',
                        band && !outside && (isEnd || di === 6) && 'rounded-e-[4px]',
                      )}
                    >
                      {outside ? (
                        <span className="w-8 text-[14px] leading-5 tracking-[-0.28px] text-gray-400" aria-hidden>
                          {pad(d.getDate())}
                        </span>
                      ) : (
                        <button
                          ref={(el) => {
                            if (el) refs.current.set(day(d).getTime(), el);
                            else refs.current.delete(day(d).getTime());
                          }}
                          type="button"
                          tabIndex={tabbable || (same(d, first) && focus.getMonth() !== month.getMonth()) ? 0 : -1}
                          aria-label={full.format(d)}
                          aria-pressed={picked || band}
                          aria-current={same(d, today) ? 'date' : undefined}
                          onClick={() => onPick(d)}
                          onMouseEnter={() => setHover(d)}
                          onFocus={() => setFocus(d)}
                          onKeyDown={(e) => onKey(e, d)}
                          className={cn(
                            'focus-ring relative h-[21px] w-[27px] rounded-[4px] text-[14px] leading-5 tracking-[-0.28px] transition-colors',
                            picked ? 'bg-primary-600 text-white' : same(d, today) ? 'border border-primary-700 text-primary-700' : 'text-black hover:bg-primary-50',
                          )}
                        >
                          {pad(d.getDate())}
                        </button>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

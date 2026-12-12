import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun1 } from '../icons';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';

export type ColorMode = 'light' | 'dark';
const STORAGE_KEY = 'miz-color-mode';

function readStored(): ColorMode | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

function systemMode(): ColorMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Light / dark mode state. Applies `data-miz-mode` to `target` (default `<html>`), remembers the
 * choice in localStorage and follows the OS setting until the user picks one.
 */
export function useColorMode({ defaultMode, target }: { defaultMode?: ColorMode; target?: () => HTMLElement | null } = {}) {
  const [mode, setModeState] = useState<ColorMode>(() => (typeof window === 'undefined' ? (defaultMode ?? 'light') : (readStored() ?? defaultMode ?? systemMode())));

  useEffect(() => {
    const el = target ? target() : document.documentElement;
    el?.setAttribute('data-miz-mode', mode);
  }, [mode, target]);

  useEffect(() => {
    if (readStored() || defaultMode || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setModeState(mq.matches ? 'dark' : 'light');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [defaultMode]);

  const setMode = useCallback((next: ColorMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* storage blocked: keep the choice for this session only */
    }
  }, []);

  return { mode, setMode, toggle: () => setMode(mode === 'dark' ? 'light' : 'dark') };
}

export interface ColorModeToggleProps {
  mode: ColorMode;
  onModeChange: (mode: ColorMode) => void;
  /** `onBrand` for the blue top bar (glass button), `default` for light surfaces. */
  tone?: 'default' | 'onBrand';
  className?: string;
}

/** Sun / moon switch. A real toggle button (aria-pressed = dark). */
export function ColorModeToggle({ mode, onModeChange, tone = 'default', className }: ColorModeToggleProps) {
  const t = useMizTransition(transitions.snappy);
  const dark = mode === 'dark';
  return (
    <button
      type="button"
      aria-pressed={dark}
      aria-label="Dark mode"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => onModeChange(dark ? 'light' : 'dark')}
      className={cn(
        'focus-ring relative inline-flex size-8 items-center justify-center overflow-hidden rounded-md transition-colors',
        tone === 'onBrand' ? 'bg-white/15 text-white hover:bg-white/25' : 'border border-border-default bg-bg-canvas text-gray-700 hover:bg-gray-50',
        className,
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={mode}
          initial={{ y: 14, rotate: -45, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -14, rotate: 45, opacity: 0 }}
          transition={t}
          className="inline-flex"
          aria-hidden
        >
          {dark ? <Moon size={18} /> : <Sun1 size={18} />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

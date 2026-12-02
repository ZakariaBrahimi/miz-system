import { Command } from 'cmdk';
import { Dialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { SearchNormal1 } from '../icons';
import { useEffect, type ReactNode } from 'react';
import { transitions, useMizTransition } from '../motion';

/*
 * Improvement: Figma shows "Search… ⌘K" in the top bar; this makes it a real command palette
 * to jump to any page or run an action from the keyboard.
 */
export interface CommandItem {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  shortcut?: string;
  keywords?: string[];
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  emptyText?: string;
}

/** Opens with ⌘K / Ctrl+K. */
export function useCommandShortcut(onOpen: () => void) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpen();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onOpen]);
}

export function CommandPalette({ open, onOpenChange, items, placeholder = 'Search pages and actions…', emptyText = 'No results.' }: CommandPaletteProps) {
  const pop = useMizTransition(transitions.gentle);
  const groups = [...new Set(items.map((i) => i.group ?? ''))];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-gray-900/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-x-0 top-[15vh] z-50 flex justify-center px-4">
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: -8 }}
                transition={pop}
                className="pointer-events-auto w-full max-w-[560px] overflow-hidden rounded-xl border border-border-default bg-bg-canvas shadow-lg"
              >
                <Dialog.Title className="sr-only">Command palette</Dialog.Title>
                <Command loop>
                  <div className="flex items-center gap-2 border-b border-border-default px-4">
                    <SearchNormal1 size={18} className="text-text-muted" aria-hidden />
                    <Command.Input autoFocus placeholder={placeholder} className="h-12 flex-1 bg-transparent text-md outline-none placeholder:text-text-placeholder" />
                    <kbd className="rounded border border-border-default px-1.5 text-xs text-text-muted">Esc</kbd>
                  </div>
                  <Command.List className="max-h-[360px] overflow-y-auto p-2">
                    <Command.Empty className="py-8 text-center text-md text-text-muted">{emptyText}</Command.Empty>
                    {groups.map((g) => (
                      <Command.Group key={g} heading={g || undefined} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-text-muted">
                        {items
                          .filter((i) => (i.group ?? '') === g)
                          .map((i) => (
                            <Command.Item
                              key={i.id}
                              value={`${i.label} ${i.keywords?.join(' ') ?? ''}`}
                              onSelect={() => {
                                i.onSelect();
                                onOpenChange(false);
                              }}
                              className="flex h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-md text-text-default data-[selected=true]:bg-primary-50 data-[selected=true]:text-text-brand"
                            >
                              {i.icon && <span className="inline-flex text-text-muted [&>svg]:size-4">{i.icon}</span>}
                              <span className="flex-1">{i.label}</span>
                              {i.shortcut && <kbd className="text-xs text-text-muted">{i.shortcut}</kbd>}
                            </Command.Item>
                          ))}
                      </Command.Group>
                    ))}
                  </Command.List>
                </Command>
              </motion.div>
            </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

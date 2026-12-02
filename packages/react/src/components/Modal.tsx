import { Dialog } from 'radix-ui';
import { AnimatePresence, motion } from 'motion/react';
import { CloseCircle, Danger } from '../icons';
import { useState, type ReactNode } from 'react';
import { cn } from '../lib/cn';
import { transitions, useMizTransition } from '../motion';
import { Button } from './Button';

/*
 * Figma: partner modals (Create New Key, Delete user?, View Secret Key… 519px wide, states Default/loading/error).
 * Improvements: fade + scale-from-96% with blurred backdrop, focus trap, Esc to close, loading state built in.
 */
export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Color of the icon circle. */
  iconTone?: 'brand' | 'error' | 'success' | 'warning';
  children?: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const iconTones = {
  brand: 'bg-primary-50 text-primary-600',
  error: 'bg-error-50 text-error-500',
  success: 'bg-success-50 text-success-500',
  warning: 'bg-warning-50 text-warning-500',
};

const widths = { sm: 'max-w-[420px]', md: 'max-w-[519px]', lg: 'max-w-[676px]' };

export function Modal({ open, onOpenChange, title, description, icon, iconTone = 'brand', children, footer, size = 'md', className }: ModalProps) {
  const fade = useMizTransition(transitions.base);
  const pop = useMizTransition(transitions.gentle);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-gray-900/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} />
            </Dialog.Overlay>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
              <Dialog.Content asChild forceMount>
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 8 }}
                  transition={pop}
                  className={cn('pointer-events-auto relative w-full rounded-xl bg-bg-canvas p-6 shadow-lg focus:outline-none', widths[size], className)}
                >
                  <div className="flex items-start gap-4">
                    {icon && <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-full [&>svg]:size-6', iconTones[iconTone])}>{icon}</span>}
                    <div className="min-w-0 flex-1">
                      <Dialog.Title className="text-xl font-[var(--miz-font-weight-strong)] text-text-strong">{title}</Dialog.Title>
                      {description ? (
                        <Dialog.Description className="mt-1 text-md text-text-muted">{description}</Dialog.Description>
                      ) : (
                        <Dialog.Description className="sr-only">{typeof title === 'string' ? title : 'Dialog'}</Dialog.Description>
                      )}
                    </div>
                    <Dialog.Close className="focus-ring -me-1 -mt-1 rounded-full p-1 text-text-muted transition-colors hover:text-text-default" aria-label="Close">
                      <CloseCircle size={20} />
                    </Dialog.Close>
                  </div>
                  {children && <div className="mt-5">{children}</div>}
                  {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export interface ConfirmDialogProps extends Omit<ModalProps, 'footer' | 'children' | 'icon' | 'iconTone'> {
  confirmLabel?: string;
  cancelLabel?: string;
  /** Destructive styling (red icon + button). */
  destructive?: boolean;
  /** Called on confirm; while its promise is pending the button shows a spinner. */
  onConfirm: () => void | Promise<void>;
  children?: ReactNode;
}

/** Confirmation before irreversible actions (improvement: delete actions in tables). */
export function ConfirmDialog({ confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive, onConfirm, onOpenChange, children, ...props }: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal
      size="sm"
      onOpenChange={(o) => !busy && onOpenChange(o)}
      icon={destructive ? <Danger /> : undefined}
      iconTone={destructive ? 'error' : 'brand'}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'primary'}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                onOpenChange(false);
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
      {...props}
    >
      {children}
    </Modal>
  );
}

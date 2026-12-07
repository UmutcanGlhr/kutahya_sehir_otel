import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  busy?: boolean;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
};

export default function AdminDrawer({
  title,
  subtitle,
  busy = false,
  onClose,
  children,
  footer,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const oldOverflow = document.body.style.overflow;

    dialog?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog?.close();
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) {
          onClose();
        }
      }}
      className="fixed inset-y-0 left-auto right-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden border-0 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/40 sm:w-[620px]"
    >
      <style>{`
        @keyframes adminDrawerEnter {
          from {
            transform: translateX(100%);
            opacity: 0.7;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .admin-drawer-content {
          animation: adminDrawerEnter 220ms ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .admin-drawer-content {
            animation: none;
          }
        }
      `}</style>

      <div className="admin-drawer-content flex h-full min-h-0 flex-col bg-white">
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-7">
          <div className="min-w-0">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
              Kütahya Şehir Otel
            </p>

            <h2 className="break-words text-lg font-semibold text-slate-900">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 break-words text-sm text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={busy}
            aria-label="Detay panelini kapat"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
          >
            <X size={19} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50/50 p-5 sm:p-7">
          {children}
        </div>

        {footer && (
          <footer className="shrink-0 border-t border-slate-200 bg-white p-5 shadow-sm sm:px-7">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}

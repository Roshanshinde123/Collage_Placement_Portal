import React from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { useToast } from '@/context/ToastContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styleMap = {
          success: {
            wrap: 'border-emerald-200 bg-white text-slate-900',
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
          },
          error: {
            wrap: 'border-rose-200 bg-white text-slate-900',
            icon: <AlertCircle className="h-5 w-5 text-rose-600" />,
          },
          warning: {
            wrap: 'border-amber-200 bg-white text-slate-900',
            icon: <TriangleAlert className="h-5 w-5 text-amber-600" />,
          },
          info: {
            wrap: 'border-blue-200 bg-white text-slate-900',
            icon: <Info className="h-5 w-5 text-[#095395]" />,
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg ${styleMap.wrap}`}
          >
            <div className="mt-0.5 shrink-0">{styleMap.icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-slate-600">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

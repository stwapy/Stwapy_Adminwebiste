'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  description?: string;
}

interface ToastContextType {
  toast: (type: ToastType, message: string, description?: string) => void;
  success: (message: string, description?: string) => void;
  error: (message: string, description?: string) => void;
  warning: (message: string, description?: string) => void;
  info: (message: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((type: ToastType, message: string, description?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message, description }]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, [removeToast]);

  const success = useCallback((msg: string, desc?: string) => addToast('success', msg, desc), [addToast]);
  const error = useCallback((msg: string, desc?: string) => addToast('error', msg, desc), [addToast]);
  const warning = useCallback((msg: string, desc?: string) => addToast('warning', msg, desc), [addToast]);
  const info = useCallback((msg: string, desc?: string) => addToast('info', msg, desc), [addToast]);

  return (
    <ToastContext.Provider value={{ toast: addToast, success, error, warning, info }}>
      {children}
      {/* Toast Render Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          let border = 'border-slate-200';
          let bg = 'bg-white';
          let icon = <Info className="w-5 h-5 text-[#5423A5]" />;

          if (t.type === 'success') {
            border = 'border-emerald-200';
            icon = <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
          } else if (t.type === 'error') {
            border = 'border-rose-200';
            icon = <XCircle className="w-5 h-5 text-rose-600" />;
          } else if (t.type === 'warning') {
            border = 'border-amber-200';
            icon = <AlertTriangle className="w-5 h-5 text-amber-500" />;
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-auto p-4 rounded-2xl border ${border} ${bg} shadow-xl flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3 duration-200`}
            >
              <div className="shrink-0 mt-0.5">{icon}</div>
              <div className="flex-1 text-left min-w-0">
                <p className="text-xs font-bold text-[#222222] tracking-wide">{t.message}</p>
                {t.description && <p className="text-[11px] text-[#6B7280] mt-0.5 leading-relaxed">{t.description}</p>}
              </div>
              <button
                onClick={() => removeToast(t.id)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

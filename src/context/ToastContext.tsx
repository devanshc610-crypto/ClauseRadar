import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useTheme } from './ThemeContext';

export type ToastVariant = 'info' | 'success' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

export interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const shouldReduceMotion = useReducedMotion();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, variant }]);
      const timer = window.setTimeout(() => dismiss(id), 3200);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(() => ({ showToast }), [showToast]);

  const iconFor = (variant: ToastVariant) => {
    if (variant === 'success') {
      return (
        <CheckCircle2
          className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#047857]' : 'text-[#34e5a6]'}`}
          aria-hidden="true"
        />
      );
    }
    if (variant === 'warning') {
      return (
        <AlertTriangle
          className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#b45309]' : 'text-[#ffb020]'}`}
          aria-hidden="true"
        />
      );
    }
    return (
      <Info
        className={`h-4 w-4 shrink-0 ${isLight ? 'text-[#6d28d9]' : 'text-[#c084fc]'}`}
        aria-hidden="true"
      />
    );
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-5 right-4 sm:right-6 z-50 flex flex-col items-end gap-2 max-w-[calc(100vw-2rem)]"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              role="status"
              className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs sm:text-[13px] font-heading font-medium backdrop-blur-xl ${
                isLight
                  ? 'border-[#5b2182]/18 bg-white/92 text-[#190e24] shadow-[0_18px_40px_-14px_rgba(45,18,64,0.3)]'
                  : 'border-[#c084fc]/28 bg-[#12081c]/90 text-[#f4eff8] shadow-[0_18px_44px_-14px_rgba(0,0,0,0.85),0_0_24px_-10px_rgba(157,78,221,0.45)]'
              }`}
            >
              {iconFor(toast.variant)}
              <span className="leading-snug">{toast.message}</span>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className={`ml-1 rounded-lg p-1 transition-colors cursor-pointer ${
                  isLight
                    ? 'text-[#75618a] hover:bg-[#5b2182]/10 hover:text-[#190e24]'
                    : 'text-[#a99cb8] hover:bg-white/10 hover:text-white'
                }`}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>.');
  }
  return ctx;
}

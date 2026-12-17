import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const timer = useRef<number>();
  const show = useCallback((m: string) => {
    setMsg(m);
    setN((x) => x + 1);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(null), 1600);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && <div key={n} className="px-toast" role="status">{msg}</div>}
    </ToastCtx.Provider>
  );
}

import { useEffect, useRef } from 'react';

/**
 * 한 번 탭 / 두 번 탭 구분.
 * 체크 상자(.pk-check)를 누르면 바로 한 번 탭으로 처리하고,
 * 글자 부분은 잠깐(240ms) 기다렸다가 두 번째 탭이 오면 두 번 탭으로 처리한다.
 */
export function useDoubleTap<T>(onTap: (v: T) => void, onDouble: (v: T) => void, wait = 240) {
  const timer = useRef<number>();
  const last = useRef<{ key: string; at: number } | null>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (key: string, v: T, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.pk-check')) {
      window.clearTimeout(timer.current); last.current = null;
      onTap(v);
      return;
    }
    const now = Date.now();
    if (last.current && last.current.key === key && now - last.current.at < wait) {
      window.clearTimeout(timer.current); last.current = null;
      onDouble(v);
      return;
    }
    window.clearTimeout(timer.current);
    last.current = { key, at: now };
    timer.current = window.setTimeout(() => { last.current = null; onTap(v); }, wait);
  };
}

import { useState } from 'react';

/**
 * 입력 창이 열리는 바로 그 렌더에서 fn 실행 (useEffect보다 먼저).
 * → 다시 열었을 때 이전 입력값이 한순간도 남지 않아, 열자마자 닫아도 엉뚱한 값이 저장되지 않는다.
 * key 가 바뀌어도(다른 항목을 열면) 다시 실행.
 */
export function useOnOpen(open: boolean, key: unknown, fn: () => void) {
  const [prev, setPrev] = useState<{ open: boolean; key: unknown }>({ open, key });
  if (prev.open !== open || (open && prev.key !== key)) {
    setPrev({ open, key });
    if (open) fn();
  }
}

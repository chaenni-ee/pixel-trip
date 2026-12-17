const DOW = ['일', '월', '화', '수', '목', '금', '토'];

export const pad = (n: number) => String(n).padStart(2, '0');
export const toDateStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** 'YYYY-MM-DD' 또는 'YYYY-MM-DDTHH:mm' → 로컬 Date */
export function parseLocal(s: string, fallbackTime = '00:00'): Date | null {
  if (!s) return null;
  const [d, t] = s.split('T');
  const [y, m, day] = d.split('-').map(Number);
  const [hh, mm] = (t || fallbackTime).split(':').map(Number);
  if (!y || !m || !day) return null;
  return new Date(y, m - 1, day, hh || 0, mm || 0);
}

export function fmtDate(s: string, withDow = true) {
  const d = parseLocal(s);
  if (!d) return '-';
  return `${d.getMonth() + 1}.${d.getDate()}${withDow ? ` (${DOW[d.getDay()]})` : ''}`;
}

export const fmtTime = (s: string) => (s.includes('T') ? s.split('T')[1] : s) || '--:--';

export function fmtRange(a: string, b: string) {
  if (!a) return '날짜 미정';
  const da = parseLocal(a)!;
  const yr = `${da.getFullYear()}.`;
  return `${yr}${fmtDate(a)} ~ ${b ? fmtDate(b) : '?'}`;
}

/** 달력 기준 날짜 차이 (b - a, 일) */
export function dayDiff(a: Date, b: Date) {
  const A = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const B = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((B - A) / 86400000);
}

export function fmtDuration(ms: number) {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  if (d > 0) return `${d}일 ${h}시간`;
  if (h > 0) return `${h}시간 ${m}분`;
  return `${m}분`;
}

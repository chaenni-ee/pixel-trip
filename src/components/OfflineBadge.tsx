import { useEffect, useState } from 'react';

export function OfflineBadge() {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (!offline) return null;
  return <span className="offline-badge" role="status" title="저장된 내용을 보여 주고 있어요">● OFFLINE</span>;
}

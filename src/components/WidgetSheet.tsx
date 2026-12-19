import { useEffect, useRef, useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { buildWidget, drawPreview, widgetScript } from '../lib/widget';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { Modal } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';

/** 📲 아이폰 홈 화면 위젯 (Scriptable) 만들기 */
export function WidgetSheet({ open, trip, theme, onClose }: { open: boolean; trip: Trip | null; theme: Theme; onClose: () => void }) {
  const toast = useToast();
  const small = useRef<HTMLCanvasElement>(null);
  const medium = useRef<HTMLCanvasElement>(null);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!open || !trip) return;
    let alive = true;
    setCode(''); setErr('');
    const url = `${location.origin}${location.pathname}?trip=${encodeURIComponent(trip.id)}`;
    buildWidget(trip, theme, url).then((b) => {
      if (!alive) return;
      if (small.current) drawPreview(small.current, b, 'small');
      if (medium.current) drawPreview(medium.current, b, 'medium');
      setCode(widgetScript(b, trip.name));
    }).catch((e) => alive && setErr(String(e?.message ?? e)));
    return () => { alive = false; };
  }, [open, trip, theme]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      sfx('check'); toast('📋 위젯 코드를 복사했어요');
    } catch {
      sfx('error'); toast('⚠ 복사가 안 됐어요. 한 번 더 눌러 주세요');
    }
  };

  return (
    <Modal open={open} title="📲 홈 화면 위젯" onClose={onClose}
      footer={<><span style={{ flex: 1 }} /><PixelButton variant="white" onClick={onClose}>닫기</PixelButton>
        <PixelButton variant="yellow" sound={false} disabled={!code} onClick={copy}>{code ? '📋 위젯 코드 복사' : '만드는 중…'}</PixelButton></>}>
      <div className="wg__prev">
        <canvas ref={medium} className="wg__m" aria-label="중간 위젯 미리보기" />
        <canvas ref={small} className="wg__s" aria-label="작은 위젯 미리보기" />
      </div>
      {err && <p className="px-error">⚠ 위젯을 만들지 못했어요 ({err})</p>}
      <ol className="wg__steps">
        <li>App Store에서 <b>Scriptable</b>(무료)을 설치해요</li>
        <li>여기서 <b>📋 위젯 코드 복사</b>를 눌러요</li>
        <li>Scriptable을 열고 오른쪽 위 <b>＋</b> → 빈 화면에 <b>붙여넣기</b> → 위쪽 제목을 눌러 이름을 정해요 (예: {trip?.name} 위젯) → <b>Done</b></li>
        <li>홈 화면을 길게 눌러 <b>편집</b> → <b>위젯 추가</b> → <b>Scriptable</b> → 작게 또는 중간 크기를 골라 추가해요</li>
        <li>추가한 위젯을 길게 눌러 <b>위젯 편집</b> → <b>Script</b>에서 방금 만든 이름을 고르면 끝!</li>
      </ol>
      <p className="pk__help">D-day는 날마다 저절로 바뀌어요. 일정·준비물을 바꾼 뒤 위젯에도 보이게 하려면 코드를 다시 복사해서 Scriptable에 덮어 붙여 넣어 주세요. 위젯을 누르면 이 여행이 열려요.</p>
    </Modal>
  );
}

import { useEffect, useRef, useState } from 'react';
import type { MemoImage, Trip } from '../types';
import { compressImage, deleteImage, getImage, onImageBackendChange, putImage } from '../repository/imageStore';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { useOnOpen } from '../lib/useOnOpen';
import { Field, Modal } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';

const MAX = 30;

interface Props {
  trip: Trip;
  onChange: (fn: (t: Trip) => Trip) => void;
}

export function MemoImages({ trip, onChange }: Props) {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [viewing, setViewing] = useState<MemoImage | null>(null);
  const setImages = (fn: (l: MemoImage[]) => MemoImage[]) => onChange((t) => ({ ...t, images: fn(t.images) }));

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    const room = MAX - trip.images.length;
    if (room <= 0) { sfx('error'); toast(`⚠ 사진은 여행마다 ${MAX}장까지 넣을 수 있어요`); return; }
    const picked = list.slice(0, room);
    setBusy(picked.length);
    let ok = 0;
    for (const f of picked) {
      try {
        const { data, w, h } = await compressImage(f);
        const id = uid();
        await putImage(id, trip.id, data);
        setImages((l) => [...l, { id, caption: '', w, h, addedAt: Date.now() }]);
        ok++;
      } catch (e) {
        console.warn(e);
        toast(`⚠ "${f.name}"을(를) 넣지 못했어요${/quota|공간/i.test(String(e)) ? ' (저장 공간 부족)' : ''}`);
      }
      setBusy((n) => n - 1);
    }
    if (ok) { sfx('check'); toast(`🖼 사진 ${ok}장을 넣었어요`); }
    if (list.length > picked.length) toast(`⚠ ${MAX}장까지만 넣었어요`);
  };

  return (
    <div className="mi">
      <div className="mi__head">
        <h4 className="lk__h">🖼 참고 사진 {trip.images.length > 0 && <span>{trip.images.length}</span>}</h4>
        <PixelButton size="sm" variant="sky" disabled={busy > 0} onClick={() => input.current?.click()}>
          {busy > 0 ? `넣는 중… ${busy}` : '＋ 사진'}
        </PixelButton>
        <input ref={input} type="file" accept="image/*" multiple hidden
          onChange={(e) => { void addFiles(e.target.files); e.target.value = ''; }} />
      </div>
      {trip.images.length === 0 ? (
        <button type="button" className="mi__empty" onClick={() => input.current?.click()}>
          지도 캡처, 예약 화면, 가고 싶은 곳 사진을<br />여기에 모아 두세요 📸
        </button>
      ) : (
        <ul className="mi__grid">
          {trip.images.map((im) => (
            <li key={im.id}>
              <button type="button" className="mi__thumb" onClick={() => { sfx('open'); setViewing(im); }} aria-label={im.caption || '사진 크게 보기'}>
                <Img id={im.id} />
                {im.caption && <span className="mi__cap">{im.caption}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <ImageViewer item={viewing} onClose={() => setViewing(null)}
        onSave={(it) => { setImages((l) => l.map((x) => (x.id === it.id ? it : x))); setViewing(null); }}
        onDelete={(id) => {
          setImages((l) => l.filter((x) => x.id !== id));
          void deleteImage(id);
          setViewing(null);
          toast('🗑 사진을 지웠어요');
        }} />
    </div>
  );
}

/** 저장소에서 사진을 꺼내 보여 준다 (다른 기기에서 넣은 사진은 클라우드에서 받아 옴) */
function Img({ id, big }: { id: string; big?: boolean }) {
  const [src, setSrc] = useState<string | null>(null);
  const [state, setState] = useState<'loading' | 'ok' | 'missing'>('loading');
  const [retry, setRetry] = useState(0);
  useEffect(() => onImageBackendChange(() => setRetry((n) => n + 1)), []);
  useEffect(() => {
    let alive = true;
    let timer = 0;
    getImage(id).then((d) => {
      if (!alive) return;
      setSrc(d); setState(d ? 'ok' : 'missing');
      // 다른 기기에서 막 넣은 사진은 조금 늦게 도착할 수 있어 몇 번 더 시도
      if (!d && retry < 3) timer = window.setTimeout(() => alive && setRetry((n) => n + 1), 4000);
    }).catch(() => alive && setState('missing'));
    return () => { alive = false; window.clearTimeout(timer); };
  }, [id, retry]);
  if (state === 'ok' && src) return <img className={`photo ${big ? 'mi__big' : ''}`} src={src} alt="" />;
  return <span className="mi__ph">{state === 'loading' ? '…' : big ? '사진을 불러오지 못했어요 (로그인하거나 인터넷을 확인해 주세요)' : '☁?'}</span>;
}

function ImageViewer({ item, onClose, onSave, onDelete }: {
  item: MemoImage | null; onClose: () => void; onSave: (i: MemoImage) => void; onDelete: (id: string) => void;
}) {
  const toast = useToast();
  const [cap, setCap] = useState('');
  useOnOpen(!!item, item, () => setCap(item?.caption ?? ''));
  if (!item) return null;
  const dismiss = () => {
    if (cap.trim() !== item.caption) { onSave({ ...item, caption: cap.trim() }); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open title="사진 보기" onClose={dismiss}
      footer={<>
        <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('이 사진을 지울까요?') && onDelete(item.id)}>삭제</PixelButton>
        <span style={{ flex: 1 }} />
        <PixelButton sound="check" onClick={() => onSave({ ...item, caption: cap.trim() })}>저장</PixelButton>
      </>}>
      <div className="mi__view"><Img id={item.id} big /></div>
      <Field label="설명"><input className="px-input" value={cap} maxLength={60} placeholder="예) 2일차 점심 가게 위치" onChange={(e) => setCap(e.target.value)} /></Field>
    </Modal>
  );
}

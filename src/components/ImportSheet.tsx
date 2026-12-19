import { useRef, useState } from 'react';
import type { Trip } from '../types';
import { parseImport } from '../lib/importTrips';
import { useOnOpen } from '../lib/useOnOpen';
import { sfx } from '../lib/sound';
import { Modal } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';

/** 정리해 받은 여행 붙여넣기 / 파일로 가져오기 */
export function ImportSheet({ open, onClose, onImport }: { open: boolean; onClose: () => void; onImport: (trips: Trip[]) => void }) {
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const file = useRef<HTMLInputElement>(null);
  useOnOpen(open, null, () => { setText(''); setErr(''); });

  const run = (src: string) => {
    try { const trips = parseImport(src); sfx('switch'); onImport(trips); }
    catch (e) { sfx('error'); setErr((e as Error).message); }
  };
  let preview = '';
  try { if (text.trim()) preview = parseImport(text).map((t) => `${t.name} (${t.startDate.slice(5).replace('-', '.') || '날짜 미정'})`).join(', '); } catch { /* 입력 중 */ }

  return (
    <Modal open={open} title="📥 여행 가져오기" onClose={onClose}
      footer={<><span style={{ flex: 1 }} /><PixelButton variant="white" onClick={onClose}>취소</PixelButton>
        <PixelButton variant="yellow" sound={false} disabled={!text.trim()} onClick={() => run(text)}>가져오기!</PixelButton></>}>
      <p className="pk__help">정리해 받은 여행 글을 <b>전부 복사</b>해서 아래에 붙여 넣어 주세요. 이미 있는 여행(이름·날짜가 같으면)에는 <b>없는 것만 더해요</b>. 로그인해 두면 다른 기기에도 같이 저장돼요.</p>
      <textarea className="px-input imp__text" value={text} onChange={(e) => { setText(e.target.value); setErr(''); }}
        placeholder='{"trips": [ ... ]}' aria-label="여행 데이터 붙여넣기" spellCheck={false} />
      {preview && <p className="imp__ok">✅ {preview}</p>}
      {err && <p className="px-error">⚠ {err}</p>}
      <div className="imp__file">
        <span>파일로 받았다면</span>
        <PixelButton size="sm" variant="white" onClick={() => file.current?.click()}>📄 파일 고르기</PixelButton>
        <input ref={file} type="file" accept=".json,application/json,text/plain" hidden
          onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(await f.text()); }} />
      </div>
    </Modal>
  );
}

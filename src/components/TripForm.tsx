import { emptyBudget } from '../repository/normalize';
import { useState } from 'react';
import { useOnOpen } from '../lib/useOnOpen';
import type { PackingTemplateItem, Trip } from '../types';
import { mergeTemplate } from '../lib/packing';
import { THEMES } from '../themes';
import { Modal, Field } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';
import { Sprite } from './pixel/Sprite';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';

interface Props {
  open: boolean;
  initial?: Trip | null; // 있으면 수정 모드
  onClose: () => void;
  onSubmit: (trip: Trip) => void;
  onDelete?: (id: string) => void;
  onPreviewTheme: (themeId: string | null) => void;
  template: PackingTemplateItem[];
  onOpenImport?: () => void;
  onOpenWidget?: () => void;
}

export function TripForm({ open, initial, onClose, onSubmit, onDelete, onPreviewTheme, template, onOpenImport, onOpenWidget }: Props) {
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [themeId, setThemeId] = useState(THEMES[0].id);
  const [error, setError] = useState('');
  const [useTpl, setUseTpl] = useState(true);

  useOnOpen(open, initial?.id, () => {
    setName(initial?.name ?? '');
    setStart(initial?.startDate ?? '');
    setEnd(initial?.endDate ?? '');
    setThemeId(initial?.themeId ?? THEMES[0].id);
    setError('');
    setUseTpl(true);
  });

  const close = () => { onPreviewTheme(null); onClose(); };
  const toast = useToast();

  const submit = () => {
    if (!name.trim()) { setError('여행지 이름을 입력해 주세요'); sfx('error'); return false; }
    if (start && end && end < start) { setError('끝나는 날이 시작일보다 빨라요'); sfx('error'); return false; }
    const now = Date.now();
    const trip: Trip = initial
      ? { ...initial, name: name.trim(), startDate: start, endDate: end, themeId }
      : { id: uid(), name: name.trim(), startDate: start, endDate: end, themeId,
          flights: [], stays: [], schedule: [], packing: useTpl ? mergeTemplate([], template)[0] : [], todos: [], links: [], memo: '', images: [], budget: emptyBudget(), createdAt: now, updatedAt: now };
    onPreviewTheme(null);
    onSubmit(trip);
    return true;
  };

  /** ✕·바깥 누르기·Esc: 이름을 적었으면 자동 저장 ('취소' 버튼만 버림) */
  const dismiss = () => {
    const changed = initial
      ? name.trim() !== initial.name || start !== initial.startDate || end !== initial.endDate || themeId !== initial.themeId
      : !!name.trim();
    if (!changed) { close(); return; }
    if (submit()) toast('💾 닫으면서 자동 저장했어요');
  };

  return (
    <Modal
      open={open}
      title={initial ? '여행지 수정' : '새 여행지'}
      onClose={dismiss}
      footer={
        <>
          {initial && onDelete && (
            <PixelButton variant="white" size="sm" sound="error" onClick={() => {
              if (confirm(`'${initial.name}' 여행을 삭제할까요? 되돌릴 수 없어요.`)) onDelete(initial.id);
            }}>삭제</PixelButton>
          )}
          <span style={{ flex: 1 }} />
          <PixelButton variant="white" onClick={close}>취소</PixelButton>
          <PixelButton variant="yellow" sound="switch" onClick={submit}>{initial ? '저장' : '추가!'}</PixelButton>
        </>
      }
    >
      <Field label="여행지 이름">
        <input className="px-input" value={name} maxLength={20} placeholder="예) 오사카, 제주" onChange={(e) => setName(e.target.value)} autoFocus />
      </Field>
      <div className="px-row2">
        <Field label="시작일"><input className="px-input" type="date" value={start} onChange={(e) => setStart(e.target.value)} /></Field>
        <Field label="종료일"><input className="px-input" type="date" value={end} min={start || undefined} onChange={(e) => setEnd(e.target.value)} /></Field>
      </div>
      <div className="px-field">
        <span className="px-field__label">테마 선택</span>
        <div className="theme-grid" role="radiogroup" aria-label="테마">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={themeId === t.id}
              className={`theme-tile ${themeId === t.id ? 'is-active' : ''}`}
              style={{ background: `linear-gradient(${t.palette.screen}, ${t.palette.screen2})`, color: t.palette.ink }}
              onClick={() => { sfx('click'); setThemeId(t.id); onPreviewTheme(t.id); }}
            >
              <Sprite sprite={t.character} scale={3} />
              <span>{t.emoji} {t.name}</span>
            </button>
          ))}
        </div>
      </div>
      {!initial && (
        <label className="px-check">
          <input type="checkbox" checked={useTpl} onChange={(e) => setUseTpl(e.target.checked)} />
          <span>🎒 공통 준비물 템플릿 불러오기 ({template.length}개)</span>
        </label>
      )}
      {error && <p className="px-error">⚠ {error}</p>}
      {initial && onOpenWidget && (
        <button type="button" className="imp__link" onClick={() => { sfx('open'); onPreviewTheme(null); onOpenWidget(); }}>
          📲 이 여행으로 아이폰 홈 화면 위젯 만들기
        </button>
      )}
      {!initial && onOpenImport && (
        <button type="button" className="imp__link" onClick={() => { sfx('open'); onPreviewTheme(null); onOpenImport(); }}>
          📥 정리해 받은 여행이 있나요? 붙여넣어 가져오기
        </button>
      )}
    </Modal>
  );
}

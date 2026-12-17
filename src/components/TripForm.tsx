import { useEffect, useState } from 'react';
import type { PackingTemplateItem, Trip } from '../types';
import { mergeTemplate } from '../lib/packing';
import { THEMES } from '../themes';
import { Modal, Field } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';
import { Sprite } from './pixel/Sprite';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';

interface Props {
  open: boolean;
  initial?: Trip | null; // 있으면 수정 모드
  onClose: () => void;
  onSubmit: (trip: Trip) => void;
  onDelete?: (id: string) => void;
  onPreviewTheme: (themeId: string | null) => void;
  template: PackingTemplateItem[];
}

export function TripForm({ open, initial, onClose, onSubmit, onDelete, onPreviewTheme, template }: Props) {
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [themeId, setThemeId] = useState(THEMES[0].id);
  const [error, setError] = useState('');
  const [useTpl, setUseTpl] = useState(true);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setStart(initial?.startDate ?? '');
    setEnd(initial?.endDate ?? '');
    setThemeId(initial?.themeId ?? THEMES[0].id);
    setError('');
    setUseTpl(true);
  }, [open, initial]);

  const close = () => { onPreviewTheme(null); onClose(); };

  const submit = () => {
    if (!name.trim()) { setError('여행지 이름을 입력해 주세요'); sfx('error'); return; }
    if (start && end && end < start) { setError('끝나는 날이 시작일보다 빨라요'); sfx('error'); return; }
    const now = Date.now();
    const trip: Trip = initial
      ? { ...initial, name: name.trim(), startDate: start, endDate: end, themeId }
      : { id: uid(), name: name.trim(), startDate: start, endDate: end, themeId,
          flights: [], stays: [], schedule: [], packing: useTpl ? mergeTemplate([], template)[0] : [], links: [], memo: '', createdAt: now, updatedAt: now };
    onPreviewTheme(null);
    onSubmit(trip);
  };

  return (
    <Modal
      open={open}
      title={initial ? '여행지 수정' : '새 여행지'}
      onClose={close}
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
    </Modal>
  );
}

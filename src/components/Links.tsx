import { useEffect, useState } from 'react';
import type { LinkItem, Trip } from '../types';
import { fetchYouTubeTitle, normalizeUrl, parseYouTubeId, PAUSE_HERO, ytThumb } from '../lib/youtube';
import { hostOf, siteOf } from '../lib/links';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { PixelButton } from './pixel/PixelUI';
import { Field, Modal } from './pixel/Modal';
import { useOnOpen } from '../lib/useOnOpen';

interface Props {
  trip: Trip;
  onChange: (fn: (t: Trip) => Trip) => void;
}

export function Links({ trip, onChange }: Props) {
  const toast = useToast();
  const [url, setUrl] = useState('');
  const [memo, setMemo] = useState('');
  const [editing, setEditing] = useState<LinkItem | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const setLinks = (fn: (l: LinkItem[]) => LinkItem[]) => onChange((t) => ({ ...t, links: fn(t.links) }));
  const patch = (id: string, p: Partial<LinkItem>) => setLinks((l) => l.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const videos = trip.links.filter((l) => parseYouTubeId(l.url));
  const others = trip.links.filter((l) => !parseYouTubeId(l.url));

  const add = async () => {
    const u = normalizeUrl(url);
    let valid = false;
    try { valid = !!new URL(u).hostname.includes('.'); } catch { /* invalid */ }
    if (!valid) { sfx('error'); toast('⚠ 링크 주소를 확인해 주세요'); return; }
    const ytId = parseYouTubeId(u);
    const item: LinkItem = {
      id: uid(), url: u, memo: memo.trim(),
      title: ytId ? 'YouTube 영상' : siteOf(u).name,
      featured: ytId ? videos.length === 0 : undefined, // 첫 영상은 자동으로 대표
    };
    setLinks((l) => [...l, item]);
    setUrl(''); setMemo('');
    sfx('check');
    toast(ytId ? '📺 영상을 추가했어요' : '🔗 링크를 추가했어요');
    if (ytId) {
      const title = await fetchYouTubeTitle(u);
      if (title) patch(item.id, { title });
    }
  };

  const feature = (id: string) => {
    sfx('check');
    setLinks((l) => l.map((x) => (parseYouTubeId(x.url) ? { ...x, featured: x.id === id } : x)));
    toast('⭐ 대표 영상으로 정했어요');
  };

  return (
    <div className="lk">
      <form className="lk__add" noValidate onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <input className="px-input" type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="유튜브·인스타·블로그 링크 붙여넣기" aria-label="링크 주소" />
        <div className="lk__row">
          <input className="px-input" value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="짧은 메모 (선택)" aria-label="메모" maxLength={80} />
          <PixelButton type="submit" size="sm" sound={false}>＋ 추가</PixelButton>
        </div>
      </form>

      {trip.links.length === 0 && (
        <p className="empty">유튜브 링크를 넣으면 위쪽 TV에서<br />음소거로 자동 재생돼요 📺</p>
      )}

      {videos.length > 0 && (
        <section>
          <h4 className="lk__h">📺 영상 <span>{videos.length}</span></h4>
          <ul className="lk-list">
            {videos.map((v) => {
              const id = parseYouTubeId(v.url)!;
              return (
                <li key={v.id} className="lk-video">
                  <div className="lk-video__media">
                    {playing === v.id ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
                        title={v.title}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                      />
                    ) : (
                      <button type="button" className="lk-video__thumb" aria-label={`${v.title} 재생`}
                        onClick={() => { sfx('open'); window.dispatchEvent(new Event(PAUSE_HERO)); setPlaying(v.id); }}>
                        <Thumb id={id} />
                        <span className="lk-video__play" aria-hidden>▶</span>
                      </button>
                    )}
                    {v.featured && <span className="lk-video__star">⭐ 대표</span>}
                  </div>
                  <div className="lk-video__info">
                    <strong className="lk__title">{v.title}</strong>
                    {v.memo && <p className="lk__memo">💬 {v.memo}</p>}
                    <div className="lk__actions">
                      {!v.featured && <PixelButton size="sm" variant="white" sound={false} onClick={() => feature(v.id)}>⭐ 대표로</PixelButton>}
                      <PixelButton size="sm" variant="white" onClick={() => setEditing(v)}>✎ 메모</PixelButton>
                      <a className="px-btn px-btn--sky px-btn--sm" href={v.url} target="_blank" rel="noreferrer">↗ 유튜브</a>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {others.length > 0 && (
        <section>
          <h4 className="lk__h">🔗 링크 <span>{others.length}</span></h4>
          <ul className="lk-list">
            {others.map((l) => {
              const site = siteOf(l.url);
              return (
                <li key={l.id} className="lk-card">
                  <a className="lk-card__main" href={l.url} target="_blank" rel="noreferrer">
                    <span className="lk-card__icon" style={{ background: site.color, color: site.fg }} aria-hidden>{site.short}</span>
                    <span className="lk-card__text">
                      <strong className="lk__title">{l.title || site.name}</strong>
                      <span className="lk-card__host">{site.name !== hostOf(l.url) ? `${site.name} · ` : ''}{hostOf(l.url)}</span>
                    </span>
                    <span className="lk-card__go" aria-hidden>↗</span>
                  </a>
                  {l.memo && <p className="lk__memo">💬 {l.memo}</p>}
                  <button type="button" className="icon-btn lk-card__edit" aria-label={`${l.title} 수정`} onClick={() => { sfx('open'); setEditing(l); }}>✎</button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <LinkEditor
        item={editing}
        onClose={() => setEditing(null)}
        onSave={(it) => { setLinks((l) => l.map((x) => (x.id === it.id ? it : x))); setEditing(null); }}
        onDelete={(id) => {
          setLinks((l) => {
            const rest = l.filter((x) => x.id !== id);
            // 대표 영상을 지웠으면 남은 첫 영상을 대표로
            if (!rest.some((x) => x.featured)) {
              const first = rest.find((x) => parseYouTubeId(x.url));
              if (first) return rest.map((x) => (x.id === first.id ? { ...x, featured: true } : x));
            }
            return rest;
          });
          if (playing === id) setPlaying(null);
          setEditing(null);
        }}
      />
    </div>
  );
}

function Thumb({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [id]);
  return failed
    ? <span className="lk-video__noimg">▶ YouTube</span>
    : <img className="photo" src={ytThumb(id)} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

function LinkEditor({ item, onClose, onSave, onDelete }: {
  item: LinkItem | null; onClose: () => void; onSave: (i: LinkItem) => void; onDelete: (id: string) => void;
}) {
  const [d, setD] = useState<LinkItem | null>(item);
  const toast = useToast();
  useOnOpen(!!item, item, () => setD(item));
  if (!d || !item) return null;
  const build = (): LinkItem => ({ ...d, url: normalizeUrl(d.url) || d.url, title: d.title.trim(), memo: d.memo.trim() });
  const dismiss = () => {
    const v = build();
    if (item && JSON.stringify(v) !== JSON.stringify(item)) { onSave(v); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open={!!item} title="링크 수정" onClose={dismiss}
      footer={<>
        <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('이 링크를 삭제할까요?') && onDelete(d.id)}>삭제</PixelButton>
        <span style={{ flex: 1 }} />
        <PixelButton variant="white" onClick={onClose}>취소</PixelButton>
        <PixelButton sound="check" onClick={() => onSave(build())}>저장</PixelButton>
      </>}>
      <Field label="제목"><input className="px-input" value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} /></Field>
      <Field label="메모"><input className="px-input" value={d.memo} maxLength={80} placeholder="예) 3분부터 맛집 소개" onChange={(e) => setD({ ...d, memo: e.target.value })} /></Field>
      <Field label="링크 주소"><input className="px-input" type="url" value={d.url} onChange={(e) => setD({ ...d, url: e.target.value })} /></Field>
    </Modal>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { applyTheme, getTheme } from './themes';
import { useTrips } from './store/useTrips';
import { usePackingTemplate } from './store/usePackingTemplate';
import { TripTabs } from './components/TripTabs';
import { TripForm } from './components/TripForm';
import { Hero } from './components/Hero';
import { CoreCards } from './components/CoreCards';
import { Sections } from './components/Sections';
import { Floor } from './components/Stage';
import { Bubble, PixelButton, PixelTitle, Twinkle } from './components/pixel/PixelUI';
import { Sprite } from './components/pixel/Sprite';
import { isSoundOn, onSoundChange, setSoundOn } from './lib/sound';
import type { Trip } from './types';
import { ImportSheet } from './components/ImportSheet';
import { WidgetSheet } from './components/WidgetSheet';
import { mergeInto, sameTrip } from './lib/importTrips';
import { PixelTransition } from './components/PixelTransition';
import { OfflineBadge } from './components/OfflineBadge';
import { setupPWA } from './lib/pwa';
import { useToast } from './lib/toast';
import { deleteImage } from './repository/imageStore';
import { CloudButton, CloudSheet } from './components/CloudSheet';
import { onCloudError, onCloudUpload, startCloud } from './cloud/cloud';
import type { CoreEditRequest } from './components/Schedule';

export default function App() {
  const toast = useToast();
  const [saved, setSaved] = useState(0); // 저장 표시 깜빡임용
  const [saveError, setSaveError] = useState<string | null>(null);
  const onSaveError = useCallback((msg: string) => {
    setSaveError(msg);
    toast(`⚠ 저장 실패: ${msg}`);
  }, [toast]);
  const { trips, active, activeId, loaded, setActiveId, addTrip, updateTrip, deleteTrip } = useTrips({
    onSaved: () => { setSaved(Date.now()); setSaveError(null); },
    onError: onSaveError,
  });
  const { template, saveTemplate } = usePackingTemplate(onSaveError);
  const [applyUpdate, setApplyUpdate] = useState<(() => void) | null>(null);
  const [cloudOpen, setCloudOpen] = useState(false);
  useEffect(() => {
    startCloud();
    const a = onCloudError(onSaveError);
    const b = onCloudUpload((n) => toast(`☁ 이 기기의 여행 ${n}개를 클라우드에 올렸어요`));
    return () => { a(); b(); };
  }, [onSaveError, toast]);
  const [formOpen, setFormOpen] = useState<'new' | 'edit' | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [widgetOpen, setWidgetOpen] = useState(false);
  // 위젯을 누르면 ?trip=… 으로 열린다 → 그 여행 보여 주기
  useEffect(() => {
    if (!loaded) return;
    const q = new URLSearchParams(location.search).get('trip');
    if (!q) return;
    if (trips.some((t) => t.id === q)) setActiveId(q);
    history.replaceState(null, '', location.pathname + location.hash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  const [previewTheme, setPreviewTheme] = useState<string | null>(null);
  const [sound, setSound] = useState(isSoundOn());
  const [coreEdit, setCoreEdit] = useState<(CoreEditRequest & { n: number }) | null>(null);
  useEffect(() => onSoundChange(setSound), []);
  useEffect(() => setupPWA({
    onOfflineReady: () => toast('📦 이제 오프라인에서도 열 수 있어요'),
    onNeedRefresh: (apply) => setApplyUpdate(() => apply),
  }), [toast]);

  const theme = getTheme(previewTheme ?? active?.themeId);
  useEffect(() => applyTheme(theme), [theme]);

  const onSubmit = (trip: Trip) => {
    if (formOpen === 'edit') updateTrip(trip.id, trip);
    else addTrip(trip);
    setFormOpen(null);
  };

  if (!loaded) return null;

  return (
    <div className="app">
      <header className="topbar">
        <span className="topbar__brand">
          채니리얼트립 <OfflineBadge />
          {saveError
            ? <span className="save-state is-error" role="alert" title={saveError}>⚠ 저장 안 됨</span>
            : saved > 0 && <span key={saved} className="save-state" role="status">✓ 저장됨</span>}
        </span>
        <button type="button" className="sound-toggle" aria-pressed={sound} onClick={() => setSoundOn(!sound)}>
          {sound ? '♪ ON' : '♪ OFF'}
        </button>
        <CloudButton onClick={() => setCloudOpen(true)} />
        <span className="topbar__ver">2026 VER.</span>
      </header>

      <main className="cabinet">
        <TripTabs trips={trips} activeId={activeId} onSelect={setActiveId} onAdd={() => setFormOpen('new')} />

        {active ? (
          <div className="trip-view" key={active.id}>
            <Hero trip={active} theme={theme} onEdit={() => setFormOpen('edit')} />
            <CoreCards trip={active} onChange={(fn) => updateTrip(active.id, fn)} editRequest={coreEdit} onEditRequestDone={() => setCoreEdit(null)} />
            <Sections trip={active} theme={theme} onChange={(fn) => updateTrip(active.id, fn)}
              onEditCore={(req) => setCoreEdit({ ...req, n: Date.now() })}
              template={template} onSaveTemplate={saveTemplate} />
          </div>
        ) : (
          <div className="welcome">
            <Twinkle size={4} />
            <PixelTitle>여행을 시작해요</PixelTitle>
            <Bubble>첫 여행지를 추가해 볼까?</Bubble>
            <Sprite sprite={theme.character} scale={6} className="bob" />
            <PixelButton onClick={() => setFormOpen('new')}>+ 새 여행지</PixelButton>
          </div>
        )}
      </main>

      <footer className="ground">
        <div className="ground__walker">
          <Bubble className="px-bubble--mini">♥</Bubble>
          <span className="ground__flip"><Sprite sprite={theme.character} scale={3} /></span>
        </div>
        <Floor />
      </footer>

      {applyUpdate && (
        <div className="update-bar" role="status">
          <span>✨ 새 버전이 있어요</span>
          <PixelButton size="sm" onClick={applyUpdate}>업데이트</PixelButton>
          <button type="button" className="update-bar__later" onClick={() => setApplyUpdate(null)} aria-label="나중에">✕</button>
        </div>
      )}

      <CloudSheet open={cloudOpen} onClose={() => setCloudOpen(false)} />

      <PixelTransition themeId={theme.id} color={theme.palette.frame} />

      <TripForm
        open={formOpen !== null}
        initial={formOpen === 'edit' ? active : null}
        onClose={() => setFormOpen(null)}
        onSubmit={onSubmit}
        onDelete={(id) => {
          trips.find((t) => t.id === id)?.images.forEach((im) => void deleteImage(im.id));
          deleteTrip(id); setFormOpen(null);
        }}
        onPreviewTheme={setPreviewTheme}
        template={template}
        onOpenImport={() => { setFormOpen(null); setImportOpen(true); }}
        onOpenWidget={() => { setFormOpen(null); setWidgetOpen(true); }}
      />
      <WidgetSheet open={widgetOpen} trip={active} theme={theme} onClose={() => setWidgetOpen(false)} />
      <ImportSheet open={importOpen} onClose={() => setImportOpen(false)}
        onImport={(list) => {
          const msgs: string[] = [];
          list.forEach((t) => {
            const cur = trips.find((x) => sameTrip(x, t));
            if (!cur) { addTrip(t); msgs.push(`${t.name} 추가`); return; }
            const { trip, added } = mergeInto(cur, t);
            if (added > 0) updateTrip(cur.id, trip);
            setActiveId(cur.id);
            msgs.push(added > 0 ? `${cur.name}에 ${added}개 더함` : `${cur.name}은 이미 다 있어요`);
          });
          setImportOpen(false);
          toast(`📥 ${msgs.join(' · ')}`);
        }} />
    </div>
  );
}

import { useEffect, useState } from 'react';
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
import { PixelTransition } from './components/PixelTransition';
import { OfflineBadge } from './components/OfflineBadge';
import { setupPWA } from './lib/pwa';
import { useToast } from './lib/toast';
import type { CoreEditRequest } from './components/Schedule';

export default function App() {
  const { trips, active, activeId, loaded, setActiveId, addTrip, updateTrip, deleteTrip } = useTrips();
  const { template, saveTemplate } = usePackingTemplate();
  const [formOpen, setFormOpen] = useState<'new' | 'edit' | null>(null);
  const [previewTheme, setPreviewTheme] = useState<string | null>(null);
  const [sound, setSound] = useState(isSoundOn());
  const [coreEdit, setCoreEdit] = useState<(CoreEditRequest & { n: number }) | null>(null);
  useEffect(() => onSoundChange(setSound), []);
  const toast = useToast();
  useEffect(() => setupPWA(() => toast('📦 이제 오프라인에서도 열 수 있어요')), [toast]);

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
        <span className="topbar__brand">PIXEL TRIP <OfflineBadge /></span>
        <button type="button" className="sound-toggle" aria-pressed={sound} onClick={() => setSoundOn(!sound)}>
          {sound ? '♪ ON' : '♪ OFF'}
        </button>
        <span>2026 VER.</span>
      </header>

      <main className="cabinet">
        <TripTabs trips={trips} activeId={activeId} onSelect={setActiveId} onAdd={() => setFormOpen('new')} />

        {active ? (
          <div className="trip-view" key={active.id}>
            <Hero trip={active} theme={theme} onEdit={() => setFormOpen('edit')} />
            <CoreCards trip={active} onChange={(fn) => updateTrip(active.id, fn)} editRequest={coreEdit} />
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

      <PixelTransition themeId={theme.id} color={theme.palette.frame} />

      <TripForm
        open={formOpen !== null}
        initial={formOpen === 'edit' ? active : null}
        onClose={() => setFormOpen(null)}
        onSubmit={onSubmit}
        onDelete={(id) => { deleteTrip(id); setFormOpen(null); }}
        onPreviewTheme={setPreviewTheme}
        template={template}
      />
    </div>
  );
}

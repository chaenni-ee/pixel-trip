import type { Trip } from '../types';
import { getTheme } from '../themes';
import { sfx } from '../lib/sound';

interface Props {
  trips: Trip[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export function TripTabs({ trips, activeId, onSelect, onAdd }: Props) {
  return (
    <nav className="trip-tabs" aria-label="여행지">
      <div className="trip-tabs__scroll">
        {trips.map((t) => {
          const active = t.id === activeId;
          return (
            <button
              key={t.id}
              type="button"
              className={`trip-tab ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={() => { if (!active) { sfx('switch'); onSelect(t.id); } }}
            >
              <span aria-hidden>{getTheme(t.themeId).emoji}</span>
              {t.name}
            </button>
          );
        })}
        <button type="button" className="trip-tab trip-tab--add" onClick={() => { sfx('open'); onAdd(); }}>
          + 새 여행지
        </button>
      </div>
    </nav>
  );
}

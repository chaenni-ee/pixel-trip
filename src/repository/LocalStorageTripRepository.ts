import type { PackingTemplateItem, Trip } from '../types';
import type { TripRepository } from './TripRepository';
import { normalizeTrip } from './normalize';

const KEY_TRIPS = 'pixeltrip:v1:trips';
const KEY_ACTIVE = 'pixeltrip:v1:activeTripId';
const KEY_TEMPLATE = 'pixeltrip:v1:packingTemplate';

function readAll(): Trip[] {
  try {
    const raw = localStorage.getItem(KEY_TRIPS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeTrip) : [];
  } catch {
    return [];
  }
}

/** 저장 공간 부족·비공개 모드 등으로 실패하면 이해하기 쉬운 오류로 바꿔 던진다 */
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    const quota = e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22);
    throw new Error(quota ? '기기 저장 공간이 부족해요' : '이 브라우저에서는 저장할 수 없어요 (비공개 모드인지 확인해 주세요)');
  }
}

function writeAll(trips: Trip[]) {
  write(KEY_TRIPS, JSON.stringify(trips));
}

export class LocalStorageTripRepository implements TripRepository {
  async listTrips() {
    return readAll().sort((a, b) => a.createdAt - b.createdAt);
  }
  async saveTrip(trip: Trip) {
    const all = readAll();
    const i = all.findIndex((t) => t.id === trip.id);
    if (i >= 0) all[i] = trip;
    else all.push(trip);
    writeAll(all);
  }
  async deleteTrip(id: string) {
    writeAll(readAll().filter((t) => t.id !== id));
  }
  async getActiveTripId() {
    return localStorage.getItem(KEY_ACTIVE);
  }
  async setActiveTripId(id: string | null) {
    if (id) write(KEY_ACTIVE, id);
    else localStorage.removeItem(KEY_ACTIVE);
  }
  /** 클라우드 내용을 이 기기에 백업할 때 (로그아웃해도 최근 내용이 남도록) */
  replaceAll(trips: Trip[], template?: PackingTemplateItem[] | null) {
    try {
      writeAll(trips);
      if (template) write(KEY_TEMPLATE, JSON.stringify(template));
    } catch { /* 백업 실패는 조용히 무시 — 원본은 클라우드에 있음 */ }
  }
  async getPackingTemplate() {
    try {
      const raw = localStorage.getItem(KEY_TEMPLATE);
      const v = raw ? JSON.parse(raw) : null;
      return Array.isArray(v) ? (v as PackingTemplateItem[]) : null;
    } catch {
      return null;
    }
  }
  async savePackingTemplate(items: PackingTemplateItem[]) {
    write(KEY_TEMPLATE, JSON.stringify(items));
  }
  subscribe(onChange: () => void) {
    // storage 이벤트는 '다른' 창에서 바꿨을 때만 온다
    const handler = (e: StorageEvent) => {
      if (e.key === null || e.key === KEY_TRIPS || e.key === KEY_TEMPLATE) onChange();
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }
}

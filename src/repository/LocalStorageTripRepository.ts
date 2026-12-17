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

function writeAll(trips: Trip[]) {
  localStorage.setItem(KEY_TRIPS, JSON.stringify(trips));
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
    if (id) localStorage.setItem(KEY_ACTIVE, id);
    else localStorage.removeItem(KEY_ACTIVE);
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
    localStorage.setItem(KEY_TEMPLATE, JSON.stringify(items));
  }
}

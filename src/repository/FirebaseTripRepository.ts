import {
  collection, deleteDoc, doc, onSnapshot, setDoc,
  type Firestore, type FirestoreError,
} from 'firebase/firestore';
import type { PackingTemplateItem, Trip } from '../types';
import type { TripRepository } from './TripRepository';
import type { LocalStorageTripRepository } from './LocalStorageTripRepository';
import { normalizeTrip } from './normalize';

/**
 * Firestore 저장소. 구조:
 *   users/{uid}/trips/{tripId}        여행 하나 = 문서 하나
 *   users/{uid}/meta/packingTemplate  공통 준비물 템플릿
 * - 오프라인이어도 기기 캐시에 먼저 저장되고, 연결되면 자동 업로드 (Firestore persistentLocalCache)
 * - 실시간 구독(onSnapshot)으로 다른 기기에서 바꾼 내용이 바로 들어온다
 * - '현재 보고 있는 여행'은 기기마다 다를 수 있으니 기기(localStorage)에 둔다
 */
export class FirebaseTripRepository implements TripRepository {
  private trips: Trip[] = [];
  private template: PackingTemplateItem[] | null = null;
  private listeners = new Set<() => void>();
  private unsubs: (() => void)[] = [];
  readonly ready: Promise<void>;

  get firestore() { return this.db; }
  get userId() { return this.uid; }

  constructor(
    private db: Firestore,
    private uid: string,
    private local: LocalStorageTripRepository,
    private onBackgroundError: (message: string) => void,
  ) {
    let tripsReady!: () => void;
    let tplReady!: () => void;
    const p1 = new Promise<void>((r) => (tripsReady = r));
    const p2 = new Promise<void>((r) => (tplReady = r));
    this.ready = Promise.all([p1, p2]).then(() => undefined);

    this.unsubs.push(onSnapshot(this.tripsCol(), { includeMetadataChanges: true }, (snap) => {
      this.trips = snap.docs.map((d) => normalizeTrip(d.data() as Partial<Trip>));
      this.backup();
      tripsReady();
      // 내가 방금 쓴 내용(아직 서버 확인 전)은 화면에 이미 있으니, 서버에서 온 변경만 알린다
      if (snap.docChanges({ includeMetadataChanges: true }).some((c) => !c.doc.metadata.hasPendingWrites)) this.emit();
    }, (e) => { this.onBackgroundError(firestoreMessage(e)); tripsReady(); }));

    this.unsubs.push(onSnapshot(this.templateDoc(), { includeMetadataChanges: true }, (snap) => {
      const items = snap.exists() ? (snap.data().items as PackingTemplateItem[] | undefined) : undefined;
      this.template = Array.isArray(items) ? items : null;
      this.backup();
      tplReady();
      if (!snap.metadata.hasPendingWrites) this.emit();
    }, (e) => { this.onBackgroundError(firestoreMessage(e)); tplReady(); }));
  }

  private tripsCol() { return collection(this.db, 'users', this.uid, 'trips'); }
  private tripDoc(id: string) { return doc(this.db, 'users', this.uid, 'trips', id); }
  private templateDoc() { return doc(this.db, 'users', this.uid, 'meta', 'packingTemplate'); }
  private emit() { this.listeners.forEach((l) => l()); }
  private backup() { this.local.replaceAll(this.trips, this.template); }

  /**
   * Firestore 쓰기는 오프라인이면 서버 확인을 끝없이 기다린다.
   * 기기 캐시에는 즉시 저장되므로 잠깐만 기다렸다가 '저장됨'으로 처리하고,
   * 나중에 실패하면(권한 등) 따로 알린다.
   */
  private settle(write: Promise<void>): Promise<void> {
    let done = false;
    const guarded = write.then(
      () => { done = true; },
      (e: FirestoreError) => {
        if (done) this.onBackgroundError(firestoreMessage(e));
        done = true;
        throw new Error(firestoreMessage(e));
      },
    );
    const soon = new Promise<void>((r) => setTimeout(r, 800)).then(() => { done = true; });
    return Promise.race([guarded, soon]);
  }

  async listTrips() {
    await this.ready;
    return [...this.trips].sort((a, b) => a.createdAt - b.createdAt);
  }
  saveTrip(trip: Trip) {
    const i = this.trips.findIndex((t) => t.id === trip.id);
    this.trips = i >= 0 ? this.trips.map((t) => (t.id === trip.id ? trip : t)) : [...this.trips, trip];
    return this.settle(setDoc(this.tripDoc(trip.id), trip));
  }
  deleteTrip(id: string) {
    this.trips = this.trips.filter((t) => t.id !== id);
    return this.settle(deleteDoc(this.tripDoc(id)));
  }
  getActiveTripId() { return this.local.getActiveTripId(); }
  setActiveTripId(id: string | null) { return this.local.setActiveTripId(id); }
  async getPackingTemplate() {
    await this.ready;
    return this.template;
  }
  savePackingTemplate(items: PackingTemplateItem[]) {
    this.template = items;
    return this.settle(setDoc(this.templateDoc(), { items }));
  }
  subscribe(onChange: () => void) {
    this.listeners.add(onChange);
    return () => { this.listeners.delete(onChange); };
  }
  dispose() {
    this.unsubs.forEach((u) => u());
    this.listeners.clear();
  }
}

function firestoreMessage(e: { code?: string; message?: string }) {
  switch (e.code) {
    case 'permission-denied': return '클라우드 접근 권한이 없어요 (Firestore 보안 규칙을 확인해 주세요)';
    case 'unavailable': return '클라우드에 연결할 수 없어요 — 연결되면 자동으로 올라가요';
    case 'resource-exhausted': return '클라우드 무료 사용량을 넘었어요';
    case 'unauthenticated': return '다시 로그인해 주세요';
    default: return '클라우드 저장 실패' + (e.code ? ` (${e.code})` : '');
  }
}

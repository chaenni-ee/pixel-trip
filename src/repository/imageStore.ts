/**
 * 메모 사진 저장소.
 * - 사진은 용량이 커서 여행 데이터(localStorage, 약 5MB)와 따로 IndexedDB에 둔다.
 * - 로그인하면 클라우드(Firestore users/{uid}/images/{id})에도 올려 다른 기기에서 볼 수 있게.
 */
export interface CloudImageBackend {
  put(id: string, tripId: string, data: string): Promise<void>;
  get(id: string): Promise<string | null>;
  del(id: string): Promise<void>;
}

const DB = 'pixeltrip-images';
const STORE = 'images';
let dbp: Promise<IDBDatabase> | null = null;
let cloud: CloudImageBackend | null = null;
const listeners = new Set<() => void>();

export function setCloudImages(b: CloudImageBackend | null) {
  cloud = b;
  listeners.forEach((l) => l()); // 로그인/로그아웃 후 못 불러온 사진 다시 시도
}
export function onImageBackendChange(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

function open() {
  dbp ??= new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return dbp;
}
async function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  return new Promise((res, rej) => {
    const tx = db.transaction(STORE, mode);
    const req = fn(tx.objectStore(STORE));
    tx.oncomplete = () => res(req.result as T);
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error ?? new Error('사진 저장 공간이 부족해요'));
  });
}

export const localGet = (id: string) => idb<string | undefined>('readonly', (s) => s.get(id)).then((v) => v ?? null).catch(() => null);
const localPut = (id: string, data: string) => idb('readwrite', (s) => s.put(data, id));
const localDel = (id: string) => idb('readwrite', (s) => s.delete(id)).catch(() => undefined);

export async function putImage(id: string, tripId: string, data: string) {
  await localPut(id, data);
  if (cloud) await cloud.put(id, tripId, data);
}

export async function getImage(id: string): Promise<string | null> {
  const hit = await localGet(id);
  if (hit) return hit;
  if (!cloud) return null;
  const data = await cloud.get(id);
  if (data) void localPut(id, data).catch(() => undefined);
  return data;
}

export async function deleteImage(id: string) {
  await localDel(id);
  if (cloud) await cloud.del(id).catch(() => undefined);
}

/** 사진을 줄여서 JPEG dataURL로 (클라우드 문서 1MB 제한 안쪽, 보통 150~400KB) */
export async function compressImage(file: Blob): Promise<{ data: string; w: number; h: number }> {
  const bmp = await loadBitmap(file);
  let max = 1600, q = 0.82;
  for (let i = 0; i < 6; i++) {
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * scale)), h = Math.max(1, Math.round(bmp.height * scale));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); // 투명 PNG 배경
    ctx.drawImage(bmp, 0, 0, w, h);
    const data = c.toDataURL('image/jpeg', q);
    if (data.length < 700_000 || i === 5) return { data, w, h };
    max = Math.round(max * 0.8); q = Math.max(0.5, q - 0.08);
  }
  throw new Error('unreachable');
}

async function loadBitmap(file: Blob): Promise<ImageBitmap | HTMLImageElement> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
}

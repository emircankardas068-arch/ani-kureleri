import { MemoryOrb, UserSettings } from '../types/memory';
import { generateDemo2026Orbs } from '../data/demoData';

const DB_NAME = 'AniKureleriDB';
const DB_VERSION = 1;
const STORE_ORBS = 'orbs';
const SETTINGS_KEY = 'ani_kureleri_settings_v1';
const ORBS_FALLBACK_KEY = 'ani_kureleri_orbs_fallback_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  name: 'Ruveyda',
  partnerName: 'rivriv <3 emoş',
  anniversaryDate: '2026-11-11',
  defaultLocation: 'İstanbul',
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  freezes: 2,
  demoSeeded: false,
  supabaseUrl: 'https://opyelcpaaeqgbpfyriqv.supabase.co',
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ORBS)) {
        db.createObjectStore(STORE_ORBS, { keyPath: 'date' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as UserSettings;
    if (!parsed.partnerName || parsed.partnerName === 'Ruveyda') {
      parsed.partnerName = 'rivriv <3 emoş';
    }
    return parsed;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export async function loadAllOrbs(): Promise<Record<string, MemoryOrb>> {
  try {
    const db = await openDb();
    const list: MemoryOrb[] = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ORBS, 'readonly');
      const store = tx.objectStore(STORE_ORBS);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
    const map: Record<string, MemoryOrb> = {};
    for (const item of list) map[item.date] = item;
    return map;
  } catch {
    try {
      const raw = localStorage.getItem(ORBS_FALLBACK_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }
}

export async function saveOrb(orb: MemoryOrb): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ORBS, 'readwrite');
      tx.objectStore(STORE_ORBS).put(orb);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await loadAllOrbs();
    all[orb.date] = orb;
    localStorage.setItem(ORBS_FALLBACK_KEY, JSON.stringify(all));
  }
}

export async function saveOrbsBulk(orbs: MemoryOrb[]): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ORBS, 'readwrite');
      const store = tx.objectStore(STORE_ORBS);
      for (const orb of orbs) store.put(orb);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await loadAllOrbs();
    for (const orb of orbs) all[orb.date] = orb;
    localStorage.setItem(ORBS_FALLBACK_KEY, JSON.stringify(all));
  }
}

export async function deleteOrb(date: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ORBS, 'readwrite');
      tx.objectStore(STORE_ORBS).delete(date);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const all = await loadAllOrbs();
    delete all[date];
    localStorage.setItem(ORBS_FALLBACK_KEY, JSON.stringify(all));
  }
}

export async function clearDemoOrbs(): Promise<void> {
  const all = await loadAllOrbs();
  const demoDates = Object.values(all)
    .filter((o) => o.isDemo)
    .map((o) => o.date);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ORBS, 'readwrite');
      const store = tx.objectStore(STORE_ORBS);
      for (const d of demoDates) store.delete(d);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    for (const d of demoDates) delete all[d];
    localStorage.setItem(ORBS_FALLBACK_KEY, JSON.stringify(all));
  }
}

export async function initializeDataIfNeeded(): Promise<{
  orbs: Record<string, MemoryOrb>;
  settings: UserSettings;
}> {
  const settings = loadSettings();
  let orbs = await loadAllOrbs();
  if (!settings.demoSeeded && Object.keys(orbs).length === 0) {
    const demo = generateDemo2026Orbs();
    await saveOrbsBulk(demo);
    settings.demoSeeded = true;
    saveSettings(settings);
    orbs = await loadAllOrbs();
  }
  return { orbs, settings };
}

/**
 * Compresses an uploaded image file to a sleek max 720px JPEG dataURL
 * so up to 5 photos per orb stay fast and lightweight in IndexedDB.
 */
export function compressImageFile(file: File, maxDim = 720, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Görsel okunamadı'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Dosya okunamadı'));
    reader.readAsDataURL(file);
  });
}

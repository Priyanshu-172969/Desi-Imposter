import { DEFAULT_USER_SETTINGS, SCHEMA_VERSION } from '../engine/constants';
import type {
  GameSession,
  PlayerGroup,
  UsedWordHistory,
  UserSettings,
  WordPack
} from '../types/game';

const DB_NAME = 'desi_imposter_db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'desi_imposter_settings_v1';
const FALLBACK_IDB_KEY = 'desi_imposter_idb_fallback_v1';

interface FallbackBlob {
  playerGroups: PlayerGroup[];
  customPacks: WordPack[];
  usedWordHistory: UsedWordHistory;
  activeSession: GameSession | null;
  completedSessions: GameSession[];
}

const DEFAULT_FALLBACK: FallbackBlob = {
  playerGroups: [
    {
      id: 'preset_hostel',
      name: 'Hostel Gang',
      players: [
        { id: 'p_h1', name: 'Aarav', avatar: '🕵️' },
        { id: 'p_h2', name: 'Rohan', avatar: '🦊' },
        { id: 'p_h3', name: 'Kabir', avatar: '🔥' },
        { id: 'p_h4', name: 'Vikram', avatar: '⚡' },
        { id: 'p_h5', name: 'Dev', avatar: '🎭' }
      ],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    },
    {
      id: 'preset_friends',
      name: 'College Friends',
      players: [
        { id: 'p_c1', name: 'Priya', avatar: '🦉' },
        { id: 'p_c2', name: 'Ananya', avatar: '👑' },
        { id: 'p_c3', name: 'Meera', avatar: '🎯' },
        { id: 'p_c4', name: 'Arjun', avatar: '🦁' },
        { id: 'p_c5', name: 'Neha', avatar: '🌶️' },
        { id: 'p_c6', name: 'Siddharth', avatar: '🕶️' }
      ],
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    }
  ],
  customPacks: [],
  usedWordHistory: {},
  activeSession: null,
  completedSessions: []
};

let memoryFallback: FallbackBlob = structuredClone(DEFAULT_FALLBACK);
let memorySettings: UserSettings = { ...DEFAULT_USER_SETTINGS };

function readFallbackBlob(): FallbackBlob {
  try {
    const raw = window.localStorage.getItem(FALLBACK_IDB_KEY);
    if (!raw) return structuredClone(memoryFallback);
    const parsed = JSON.parse(raw) as Partial<FallbackBlob>;
    return {
      playerGroups: Array.isArray(parsed.playerGroups)
        ? parsed.playerGroups
        : structuredClone(DEFAULT_FALLBACK.playerGroups),
      customPacks: Array.isArray(parsed.customPacks) ? parsed.customPacks : [],
      usedWordHistory:
        parsed.usedWordHistory && typeof parsed.usedWordHistory === 'object'
          ? parsed.usedWordHistory
          : {},
      activeSession: parsed.activeSession ?? null,
      completedSessions: Array.isArray(parsed.completedSessions) ? parsed.completedSessions : []
    };
  } catch {
    return structuredClone(memoryFallback);
  }
}

function writeFallbackBlob(blob: FallbackBlob): void {
  memoryFallback = blob;
  try {
    window.localStorage.setItem(FALLBACK_IDB_KEY, JSON.stringify(blob));
  } catch {
    // LocalStorage full or blocked; memoryFallback remains intact
  }
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDB();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('kv', 'readonly');
      const store = tx.objectStore('kv');
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<boolean> {
  const db = await openDB();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction('kv', 'readwrite');
      const store = tx.objectStore('kv');
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
}

export function loadUserSettings(): UserSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...memorySettings };
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      ...DEFAULT_USER_SETTINGS,
      ...parsed,
      schemaVersion: SCHEMA_VERSION
    };
  } catch {
    return { ...memorySettings };
  }
}

export function saveUserSettings(settings: UserSettings): void {
  memorySettings = settings;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Graceful degradation
  }
}

export interface PersistedAppData {
  playerGroups: PlayerGroup[];
  customPacks: WordPack[];
  usedWordHistory: UsedWordHistory;
  activeSession: GameSession | null;
  completedSessions: GameSession[];
}

export async function loadAllAppData(): Promise<PersistedAppData> {
  const db = await openDB();
  if (!db) {
    return readFallbackBlob();
  }

  const [groups, packs, history, activeSession, completedSessions] = await Promise.all([
    idbGet<PlayerGroup[]>('playerGroups'),
    idbGet<WordPack[]>('customPacks'),
    idbGet<UsedWordHistory>('usedWordHistory'),
    idbGet<GameSession | null>('activeSession'),
    idbGet<GameSession[]>('completedSessions')
  ]);

  const resolvedGroups =
    groups ?? structuredClone(DEFAULT_FALLBACK.playerGroups);

  if (!groups) {
    await idbSet('playerGroups', resolvedGroups);
  }

  return {
    playerGroups: resolvedGroups,
    customPacks: packs ?? [],
    usedWordHistory: history ?? {},
    activeSession: activeSession ?? null,
    completedSessions: completedSessions ?? []
  };
}

export async function savePlayerGroups(groups: PlayerGroup[]): Promise<void> {
  const ok = await idbSet('playerGroups', groups);
  const blob = readFallbackBlob();
  blob.playerGroups = groups;
  if (!ok) writeFallbackBlob(blob);
  else memoryFallback = blob;
}

export async function saveCustomPacks(packs: WordPack[]): Promise<void> {
  const ok = await idbSet('customPacks', packs);
  const blob = readFallbackBlob();
  blob.customPacks = packs;
  if (!ok) writeFallbackBlob(blob);
  else memoryFallback = blob;
}

export async function saveUsedWordHistory(history: UsedWordHistory): Promise<void> {
  const ok = await idbSet('usedWordHistory', history);
  const blob = readFallbackBlob();
  blob.usedWordHistory = history;
  if (!ok) writeFallbackBlob(blob);
  else memoryFallback = blob;
}

export async function saveActiveSession(session: GameSession | null): Promise<void> {
  const ok = await idbSet('activeSession', session);
  const blob = readFallbackBlob();
  blob.activeSession = session;
  if (!ok) writeFallbackBlob(blob);
  else memoryFallback = blob;
}

export async function saveCompletedSessions(sessions: GameSession[]): Promise<void> {
  const ok = await idbSet('completedSessions', sessions);
  const blob = readFallbackBlob();
  blob.completedSessions = sessions;
  if (!ok) writeFallbackBlob(blob);
  else memoryFallback = blob;
}

export interface FullBackupPayload {
  schemaVersion: number;
  exportedAt: string;
  settings: UserSettings;
  data: PersistedAppData;
}

export async function exportFullBackup(): Promise<string> {
  const settings = loadUserSettings();
  const data = await loadAllAppData();
  const payload: FullBackupPayload = {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings,
    data
  };
  return JSON.stringify(payload, null, 2);
}

export async function importFullBackup(rawJson: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<FullBackupPayload>;
    if (!parsed || typeof parsed !== 'object' || !parsed.data) {
      return { ok: false, error: 'Invalid backup format.' };
    }
    if (typeof parsed.schemaVersion === 'number' && parsed.schemaVersion > SCHEMA_VERSION) {
      return {
        ok: false,
        error: `Backup schema version ${parsed.schemaVersion} is newer than supported (${SCHEMA_VERSION}).`
      };
    }
    if (parsed.settings) {
      saveUserSettings({ ...DEFAULT_USER_SETTINGS, ...parsed.settings, schemaVersion: SCHEMA_VERSION });
    }
    await savePlayerGroups(parsed.data.playerGroups ?? []);
    await saveCustomPacks(parsed.data.customPacks ?? []);
    await saveUsedWordHistory(parsed.data.usedWordHistory ?? {});
    await saveActiveSession(parsed.data.activeSession ?? null);
    await saveCompletedSessions(parsed.data.completedSessions ?? []);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not parse backup JSON.' };
  }
}

export async function clearAllLocalData(): Promise<void> {
  saveUserSettings({ ...DEFAULT_USER_SETTINGS });
  await Promise.all([
    savePlayerGroups(structuredClone(DEFAULT_FALLBACK.playerGroups)),
    saveCustomPacks([]),
    saveUsedWordHistory({}),
    saveActiveSession(null),
    saveCompletedSessions([])
  ]);
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
    window.localStorage.removeItem(FALLBACK_IDB_KEY);
  } catch {
    // ignore
  }
}

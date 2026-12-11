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

type DataKey =
  | 'playerGroups'
  | 'customPacks'
  | 'usedWordHistory'
  | 'activeSession'
  | 'completedSessions';

export interface PersistedAppData {
  playerGroups: PlayerGroup[];
  customPacks: WordPack[];
  usedWordHistory: UsedWordHistory;
  activeSession: GameSession | null;
  completedSessions: GameSession[];
}

interface FallbackBlob extends PersistedAppData {
  pendingMigration?: boolean;
  dirtyKeys?: DataKey[];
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
  completedSessions: [],
  pendingMigration: false,
  dirtyKeys: []
};

let memoryFallback: FallbackBlob = structuredClone(DEFAULT_FALLBACK);
let memoryFallbackTouched = false;
let memoryFallbackHasNewerData = false;
let memorySettings: UserSettings = { ...DEFAULT_USER_SETTINGS };
let cachedDb: IDBDatabase | null = null;
let openDbPromise: Promise<IDBDatabase | null> | null = null;

// Tracks per-key write generations to prevent stale async migrations overwriting newer writes
const writeGeneration: Record<DataKey, number> = {
  playerGroups: 0,
  customPacks: 0,
  usedWordHistory: 0,
  activeSession: 0,
  completedSessions: 0
};

export function closeStorageConnection(): void {
  if (cachedDb) {
    try {
      cachedDb.close();
    } catch {
      // Ignore close failure
    }
    cachedDb = null;
  }
  openDbPromise = null;
}

/**
 * Resets in-memory state for simulating a fresh app reload in tests.
 * Does NOT wipe localStorage or IndexedDB.
 */
export function resetInMemoryCacheForTests(): void {
  closeStorageConnection();
  memoryFallback = structuredClone(DEFAULT_FALLBACK);
  memoryFallbackTouched = false;
  memoryFallbackHasNewerData = false;
  memorySettings = { ...DEFAULT_USER_SETTINGS };
}

function normalizeFallbackShape(parsed: Partial<FallbackBlob>): FallbackBlob {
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
    completedSessions: Array.isArray(parsed.completedSessions) ? parsed.completedSessions : [],
    pendingMigration: Boolean(parsed.pendingMigration),
    dirtyKeys: Array.isArray(parsed.dirtyKeys) ? parsed.dirtyKeys : []
  };
}

function readFallbackBlobRaw(): {
  hasPersistedFallback: boolean;
  hasAnyFallback: boolean;
  blob: FallbackBlob;
} {
  if (memoryFallbackHasNewerData) {
    return {
      hasPersistedFallback: false,
      hasAnyFallback: true,
      blob: structuredClone(memoryFallback)
    };
  }

  try {
    const raw = window.localStorage.getItem(FALLBACK_IDB_KEY);
    if (!raw) {
      return {
        hasPersistedFallback: false,
        hasAnyFallback: memoryFallbackTouched,
        blob: structuredClone(memoryFallback)
      };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        hasPersistedFallback: false,
        hasAnyFallback: memoryFallbackTouched,
        blob: structuredClone(memoryFallback)
      };
    }
    const normalized = normalizeFallbackShape(parsed as Partial<FallbackBlob>);
    return {
      hasPersistedFallback: true,
      hasAnyFallback: true,
      blob: normalized
    };
  } catch {
    // Corrupted JSON or localStorage inaccessible: preserve in-memory data safely
    return {
      hasPersistedFallback: false,
      hasAnyFallback: memoryFallbackTouched,
      blob: structuredClone(memoryFallback)
    };
  }
}

function writeFallbackBlob(blob: FallbackBlob): boolean {
  memoryFallback = structuredClone(blob);
  memoryFallbackTouched = true;
  try {
    window.localStorage.setItem(FALLBACK_IDB_KEY, JSON.stringify(blob));
    memoryFallbackHasNewerData = false;
    return true;
  } catch {
    // LocalStorage full or blocked; keep newer data solely in memoryFallback
    memoryFallbackHasNewerData = true;
    return false;
  }
}

function clearPersistedFallbackFlag(): void {
  memoryFallback.pendingMigration = false;
  memoryFallback.dirtyKeys = [];
  memoryFallbackHasNewerData = false;
  try {
    window.localStorage.removeItem(FALLBACK_IDB_KEY);
  } catch {
    // Ignore localStorage failure
  }
}

function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (cachedDb) {
    return Promise.resolve(cachedDb);
  }
  if (openDbPromise) {
    return openDbPromise;
  }

  openDbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          if (cachedDb === db) cachedDb = null;
          openDbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          if (cachedDb === db) cachedDb = null;
          openDbPromise = null;
        };
        cachedDb = db;
        openDbPromise = null;
        resolve(db);
      };
      req.onerror = () => {
        openDbPromise = null;
        resolve(null);
      };
      req.onblocked = () => {
        openDbPromise = null;
        resolve(null);
      };
    } catch {
      openDbPromise = null;
      resolve(null);
    }
  });

  return openDbPromise;
}

interface IdbReadResult<T> {
  ok: boolean;
  value: T | undefined;
}

async function idbGet<T>(db: IDBDatabase, key: DataKey): Promise<IdbReadResult<T>> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (res: IdbReadResult<T>) => {
      if (!settled) {
        settled = true;
        resolve(res);
      }
    };

    try {
      const tx = db.transaction('kv', 'readonly');
      const store = tx.objectStore('kv');
      const req = store.get(key);
      let readValue: T | undefined;
      let reqSucceeded = false;

      req.onsuccess = () => {
        reqSucceeded = true;
        readValue = req.result as T | undefined;
      };
      req.onerror = () => finish({ ok: false, value: undefined });
      tx.oncomplete = () =>
        finish(reqSucceeded ? { ok: true, value: readValue } : { ok: false, value: undefined });
      tx.onerror = () => finish({ ok: false, value: undefined });
      tx.onabort = () => finish({ ok: false, value: undefined });
    } catch {
      finish({ ok: false, value: undefined });
    }
  });
}

async function idbSetBatch(entries: Array<[DataKey, unknown]>): Promise<boolean> {
  if (entries.length === 0) return true;
  const db = await openDB();
  if (!db) return false;

  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (!settled) {
        settled = true;
        resolve(ok);
      }
    };

    try {
      const tx = db.transaction('kv', 'readwrite');
      const store = tx.objectStore('kv');

      tx.oncomplete = () => finish(true);
      tx.onerror = () => finish(false);
      tx.onabort = () => finish(false);

      for (const [key, value] of entries) {
        const req = store.put(value, key);
        req.onerror = () => {
          // Transaction abort/error handler settles false; abort if needed
          try {
            tx.abort();
          } catch {
            // Ignore if already aborting
          }
        };
      }
    } catch {
      finish(false);
    }
  });
}

async function idbSet<T>(key: DataKey, value: T): Promise<boolean> {
  return idbSetBatch([[key, value]]);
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

function hasNonDefaultFallbackValue(key: DataKey, fallback: FallbackBlob): boolean {
  switch (key) {
    case 'playerGroups':
      return (
        JSON.stringify(fallback.playerGroups) !== JSON.stringify(DEFAULT_FALLBACK.playerGroups)
      );
    case 'customPacks':
      return fallback.customPacks.length > 0;
    case 'usedWordHistory':
      return Object.keys(fallback.usedWordHistory).length > 0;
    case 'activeSession':
      return fallback.activeSession !== null;
    case 'completedSessions':
      return fallback.completedSessions.length > 0;
  }
}

export async function loadAllAppData(): Promise<PersistedAppData> {
  const startGens = { ...writeGeneration };
  const { hasAnyFallback, blob: fallback } = readFallbackBlobRaw();
  const db = await openDB();

  if (!db) {
    return {
      playerGroups: fallback.playerGroups,
      customPacks: fallback.customPacks,
      usedWordHistory: fallback.usedWordHistory,
      activeSession: fallback.activeSession,
      completedSessions: fallback.completedSessions
    };
  }

  const [groupsRes, packsRes, historyRes, activeRes, completedRes] = await Promise.all([
    idbGet<PlayerGroup[]>(db, 'playerGroups'),
    idbGet<WordPack[]>(db, 'customPacks'),
    idbGet<UsedWordHistory>(db, 'usedWordHistory'),
    idbGet<GameSession | null>(db, 'activeSession'),
    idbGet<GameSession[]>(db, 'completedSessions')
  ]);

  // Re-read fallback snapshot in case concurrent saveField occurred while awaiting IDB reads
  const { hasAnyFallback: latestHasFallback, blob: latestFallback } = readFallbackBlobRaw();
  const dirtySet = new Set<DataKey>(latestFallback.dirtyKeys ?? []);
  const keysToMigrate: Array<[DataKey, unknown]> = [];

  const resolveField = <K extends DataKey>(
    key: K,
    idbRes: IdbReadResult<PersistedAppData[K]>,
    defaultValue: PersistedAppData[K]
  ): PersistedAppData[K] => {
    // If a newer write occurred during load, honor latest memoryFallback without queuing stale migration
    if (writeGeneration[key] !== startGens[key]) {
      return structuredClone(memoryFallback[key]);
    }

    const fallbackValue = latestFallback[key];
    const fallbackAvailable = latestHasFallback || hasAnyFallback;

    // 1. Explicit dirty fallback data takes precedence and must migrate to IDB
    if (dirtySet.has(key)) {
      keysToMigrate.push([key, fallbackValue]);
      return fallbackValue;
    }

    // 2. IDB read transaction failed -> use valid fallback (persisted or in-memory) without wiping
    if (!idbRes.ok) {
      return fallbackAvailable ? fallbackValue : defaultValue;
    }

    // 3. Valid IDB record exists -> keep IDB as source of truth
    if (idbRes.value !== undefined) {
      return idbRes.value;
    }

    // 4. IDB record is empty/missing while fallback has valid non-default data -> migrate
    if (fallbackAvailable && hasNonDefaultFallbackValue(key, latestFallback)) {
      keysToMigrate.push([key, fallbackValue]);
      return fallbackValue;
    }

    // 5. Neither IDB nor fallback has playerGroups -> seed defaults into IDB
    if (key === 'playerGroups') {
      keysToMigrate.push([key, defaultValue]);
    }
    return defaultValue;
  };

  const resolved: PersistedAppData = {
    playerGroups: resolveField(
      'playerGroups',
      groupsRes,
      structuredClone(DEFAULT_FALLBACK.playerGroups)
    ),
    customPacks: resolveField('customPacks', packsRes, []),
    usedWordHistory: resolveField('usedWordHistory', historyRes, {}),
    activeSession: resolveField('activeSession', activeRes, null),
    completedSessions: resolveField('completedSessions', completedRes, [])
  };

  // Mirror resolved data into in-memory cache so subsequent IDB read failures still recover valid state
  memoryFallback = {
    ...structuredClone(resolved),
    pendingMigration: latestFallback.pendingMigration,
    dirtyKeys: latestFallback.dirtyKeys
  };
  memoryFallbackTouched = true;

  if (keysToMigrate.length > 0) {
    // Filter out any key modified concurrently during reads
    const safeToMigrate = keysToMigrate.filter(
      ([key]) => writeGeneration[key] === startGens[key]
    );
    const migrated = safeToMigrate.length > 0 ? await idbSetBatch(safeToMigrate) : true;
    if (migrated) {
      const stillDirty = (memoryFallback.dirtyKeys ?? []).filter(
        (k) => writeGeneration[k] !== startGens[k]
      );
      if (stillDirty.length === 0) {
        clearPersistedFallbackFlag();
      }
    }
  } else if (latestFallback.pendingMigration) {
    clearPersistedFallbackFlag();
  }

  return resolved;
}

async function saveField<K extends DataKey>(key: K, value: PersistedAppData[K]): Promise<void> {
  writeGeneration[key] += 1;
  const clonedValue = structuredClone(value);

  // Update in-memory fallback immediately so concurrent/subsequent reads never see stale data
  memoryFallback[key] = clonedValue;
  memoryFallbackTouched = true;

  const ok = await idbSet(key, clonedValue);

  if (!ok) {
    const { blob } = readFallbackBlobRaw();
    blob[key] = clonedValue;
    const dirty = new Set<DataKey>(blob.dirtyKeys ?? []);
    dirty.add(key);
    blob.pendingMigration = true;
    blob.dirtyKeys = Array.from(dirty);
    writeFallbackBlob(blob);
    return;
  }

  // Only touch localStorage if there was a pending fallback migration to update/clear
  const { hasPersistedFallback, blob } = readFallbackBlobRaw();
  if (hasPersistedFallback || blob.pendingMigration) {
    const remainingDirty = (blob.dirtyKeys ?? []).filter((k) => k !== key);
    if (remainingDirty.length === 0) {
      clearPersistedFallbackFlag();
    } else {
      blob[key] = clonedValue;
      blob.dirtyKeys = remainingDirty;
      blob.pendingMigration = true;
      writeFallbackBlob(blob);
    }
  }
}

export async function savePlayerGroups(groups: PlayerGroup[]): Promise<void> {
  await saveField('playerGroups', groups);
}

export async function saveCustomPacks(packs: WordPack[]): Promise<void> {
  await saveField('customPacks', packs);
}

export async function saveUsedWordHistory(history: UsedWordHistory): Promise<void> {
  await saveField('usedWordHistory', history);
}

export async function saveActiveSession(session: GameSession | null): Promise<void> {
  await saveField('activeSession', session);
}

export async function saveCompletedSessions(sessions: GameSession[]): Promise<void> {
  await saveField('completedSessions', sessions);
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
    const groups = Array.isArray(parsed.data.playerGroups) ? parsed.data.playerGroups : [];
    const packs = Array.isArray(parsed.data.customPacks) ? parsed.data.customPacks : [];
    const history =
      parsed.data.usedWordHistory &&
      typeof parsed.data.usedWordHistory === 'object' &&
      !Array.isArray(parsed.data.usedWordHistory)
        ? parsed.data.usedWordHistory
        : {};
    const active =
      parsed.data.activeSession && typeof parsed.data.activeSession === 'object'
        ? parsed.data.activeSession
        : null;
    const completed = Array.isArray(parsed.data.completedSessions)
      ? parsed.data.completedSessions
      : [];

    await savePlayerGroups(groups);
    await saveCustomPacks(packs);
    await saveUsedWordHistory(history);
    await saveActiveSession(active);
    await saveCompletedSessions(completed);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Could not parse backup JSON.' };
  }
}

export async function clearAllLocalData(): Promise<void> {
  saveUserSettings({ ...DEFAULT_USER_SETTINGS });
  const defaults = structuredClone(DEFAULT_FALLBACK.playerGroups);
  (Object.keys(writeGeneration) as DataKey[]).forEach((k) => {
    writeGeneration[k] += 1;
  });
  await idbSetBatch([
    ['playerGroups', defaults],
    ['customPacks', []],
    ['usedWordHistory', {}],
    ['activeSession', null],
    ['completedSessions', []]
  ]);
  memoryFallback = structuredClone(DEFAULT_FALLBACK);
  memoryFallbackTouched = false;
  memoryFallbackHasNewerData = false;
  try {
    window.localStorage.removeItem(SETTINGS_KEY);
    window.localStorage.removeItem(FALLBACK_IDB_KEY);
  } catch {
    // ignore
  }
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDefaultGameConfig } from '../engine/constants';
import { createGameSession } from '../engine/gameSessionEngine';
import {
  clearAllLocalData,
  closeStorageConnection,
  loadAllAppData,
  resetInMemoryCacheForTests,
  saveActiveSession,
  saveCompletedSessions,
  saveCustomPacks,
  savePlayerGroups,
  saveUsedWordHistory
} from '../services/storage';
import type { PlayerGroup, WordPack } from '../types/game';

interface MockIDBOptions {
  failReads?: boolean;
  failWriteRequestForKey?: string;
  abortWriteTransactionAfterPut?: boolean;
  backingMap?: Map<string, unknown>;
}

interface MockIDBStats {
  backingMap: Map<string, unknown>;
  txCompleteCount: number;
  txAbortCount: number;
  txErrorCount: number;
  reqErrorCount: number;
}

function installRealisticMockIndexedDB(opts: MockIDBOptions = {}): MockIDBStats {
  const stats: MockIDBStats = {
    backingMap: opts.backingMap ?? new Map<string, unknown>(),
    txCompleteCount: 0,
    txAbortCount: 0,
    txErrorCount: 0,
    reqErrorCount: 0
  };

  const mockIdb = {
    open: () => {
      const openReq: {
        result: unknown;
        onupgradeneeded: null | (() => void);
        onsuccess: null | (() => void);
        onerror: null | (() => void);
        onblocked: null | (() => void);
      } = {
        result: null,
        onupgradeneeded: null,
        onsuccess: null,
        onerror: null,
        onblocked: null
      };

      const fakeDb = {
        objectStoreNames: { contains: () => true },
        createObjectStore: () => ({}),
        close: () => {},
        onclose: null,
        onversionchange: null,
        transaction: (_storeName: string, mode: 'readonly' | 'readwrite') => {
          let pendingRequests = 0;
          let aborted = false;
          let errored = false;
          let finalized = false;
          const stagedWrites = new Map<string, unknown>();

          const tx: {
            oncomplete: null | (() => void);
            onerror: null | (() => void);
            onabort: null | (() => void);
            abort: () => void;
            objectStore: () => {
              get: (k: string) => {
                result?: unknown;
                onsuccess: null | (() => void);
                onerror: null | (() => void);
              };
              put: (v: unknown, k: string) => {
                onsuccess: null | (() => void);
                onerror: null | (() => void);
              };
            };
          } = {
            oncomplete: null,
            onerror: null,
            onabort: null,
            abort: () => {
              if (finalized) return;
              aborted = true;
              finalized = true;
              stagedWrites.clear();
              stats.txAbortCount += 1;
              tx.onabort?.();
            },
            objectStore: () => ({
              get: (k: string) => {
                pendingRequests += 1;
                const req: {
                  result?: unknown;
                  onsuccess: null | (() => void);
                  onerror: null | (() => void);
                } = {
                  onsuccess: null,
                  onerror: null
                };
                queueMicrotask(() => {
                  if (finalized) return;
                  if (opts.failReads) {
                    errored = true;
                    pendingRequests -= 1;
                    stats.reqErrorCount += 1;
                    req.onerror?.();
                    if (!finalized) {
                      finalized = true;
                      stats.txErrorCount += 1;
                      tx.onerror?.();
                    }
                    return;
                  }
                  req.result = stats.backingMap.has(k)
                    ? structuredClone(stats.backingMap.get(k))
                    : undefined;
                  pendingRequests -= 1;
                  req.onsuccess?.();
                  if (pendingRequests === 0 && !aborted && !errored && !finalized) {
                    finalized = true;
                    stats.txCompleteCount += 1;
                    tx.oncomplete?.();
                  }
                });
                return req;
              },
              put: (v: unknown, k: string) => {
                pendingRequests += 1;
                const req: {
                  onsuccess: null | (() => void);
                  onerror: null | (() => void);
                } = {
                  onsuccess: null,
                  onerror: null
                };
                queueMicrotask(() => {
                  if (finalized) return;
                  if (mode === 'readwrite' && opts.failWriteRequestForKey === k) {
                    errored = true;
                    pendingRequests -= 1;
                    stats.reqErrorCount += 1;
                    req.onerror?.();
                    if (!finalized) {
                      finalized = true;
                      stagedWrites.clear();
                      stats.txErrorCount += 1;
                      tx.onerror?.();
                    }
                    return;
                  }
                  stagedWrites.set(k, structuredClone(v));
                  pendingRequests -= 1;
                  req.onsuccess?.();

                  if (pendingRequests === 0 && !aborted && !errored && !finalized) {
                    // Schedule transaction completion separately after all request callbacks finish
                    queueMicrotask(() => {
                      if (finalized || aborted || errored) return;
                      if (mode === 'readwrite' && opts.abortWriteTransactionAfterPut) {
                        tx.abort();
                        return;
                      }
                      for (const [sk, sv] of stagedWrites.entries()) {
                        stats.backingMap.set(sk, sv);
                      }
                      stagedWrites.clear();
                      finalized = true;
                      stats.txCompleteCount += 1;
                      tx.oncomplete?.();
                    });
                  }
                });
                return req;
              }
            })
          };
          return tx;
        }
      };

      openReq.result = fakeDb;
      queueMicrotask(() => {
        openReq.onupgradeneeded?.();
        openReq.onsuccess?.();
      });
      return openReq;
    }
  };

  Object.defineProperty(globalThis, 'indexedDB', {
    configurable: true,
    writable: true,
    value: mockIdb
  });

  return stats;
}

const samplePack: WordPack = {
  id: 'custom_1',
  name: 'Hostel Pack',
  description: 'Offline saved',
  isCustom: true,
  schemaVersion: 1,
  words: [
    {
      id: 'w1',
      categoryId: 'custom_1',
      word: 'Maggi',
      decoyWord: 'Ramen',
      difficulty: 'easy',
      vagueHint: 'Noodles',
      tabooWords: ['kettle']
    }
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z'
};

const sampleGroup: PlayerGroup = {
  id: 'grp_custom',
  name: 'Late Night Crew',
  players: [
    { id: 'p1', name: 'Aarav', avatar: '🕵️' },
    { id: 'p2', name: 'Priya', avatar: '🦊' },
    { id: 'p3', name: 'Rohan', avatar: '🔥' }
  ],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z'
};

describe('IndexedDB Persistence & Fallback Migration (Mocked IDB)', () => {
  const originalIndexedDB = globalThis.indexedDB;

  beforeEach(async () => {
    resetInMemoryCacheForTests();
    window.localStorage.clear();
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      writable: true,
      value: undefined
    });
    await clearAllLocalData();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    resetInMemoryCacheForTests();
    Object.defineProperty(globalThis, 'indexedDB', {
      configurable: true,
      writable: true,
      value: originalIndexedDB
    });
  });

  it('1. IndexedDB unavailable, localStorage available: persists across simulated reload', async () => {
    await saveCustomPacks([samplePack]);
    await saveUsedWordHistory({ 'indian-food': ['infood_001'] });

    // Simulate reload while IndexedDB is still unavailable
    resetInMemoryCacheForTests();
    const reloaded = await loadAllAppData();
    expect(reloaded.customPacks).toEqual([samplePack]);
    expect(reloaded.usedWordHistory).toEqual({ 'indian-food': ['infood_001'] });
  });

  it('2. IndexedDB unavailable, localStorage blocked: uses in-memory fallback without throwing or losing data', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    await saveCustomPacks([samplePack]);
    await saveUsedWordHistory({ bollywood: ['bolly_001'] });

    const loaded = await loadAllAppData();
    expect(loaded.customPacks).toEqual([samplePack]);
    expect(loaded.usedWordHistory).toEqual({ bollywood: ['bolly_001'] });
  });

  it('3. In-memory fallback preserves valid data when IndexedDB reads fail (even with empty localStorage)', async () => {
    const idbBacking = new Map<string, unknown>();
    installRealisticMockIndexedDB({ failReads: false, backingMap: idbBacking });

    // Normal save writes to IDB without cluttering localStorage
    await saveCustomPacks([samplePack]);
    expect(window.localStorage.getItem('desi_imposter_idb_fallback_v1')).toBeNull();

    // Now IDB read transactions fail
    closeStorageConnection();
    installRealisticMockIndexedDB({ failReads: true, backingMap: idbBacking });

    const loaded = await loadAllAppData();
    expect(loaded.customPacks).toEqual([samplePack]);
  });

  it('4 & 8. Existing fallback data (multi-key) migrates atomically in a single transaction once IndexedDB becomes available', async () => {
    const session = createGameSession(sampleGroup.players, createDefaultGameConfig());
    const completed = { ...session, status: 'completed' as const };

    await savePlayerGroups([sampleGroup]);
    await saveCustomPacks([samplePack]);
    await saveUsedWordHistory({ 'indian-food': ['infood_001'] });
    await saveActiveSession(session);
    await saveCompletedSessions([completed]);

    const stats = installRealisticMockIndexedDB();
    const migrated = await loadAllAppData();

    // All 5 keys migrated in 1 multi-key write transaction + 5 readonly get transactions = 6 tx completions
    expect(stats.txCompleteCount).toBe(6);
    expect(migrated.playerGroups).toEqual([sampleGroup]);
    expect(migrated.customPacks).toEqual([samplePack]);
    expect(migrated.usedWordHistory).toEqual({ 'indian-food': ['infood_001'] });
    expect(migrated.activeSession?.id).toBe(session.id);
    expect(migrated.completedSessions).toHaveLength(1);
    expect(window.localStorage.getItem('desi_imposter_idb_fallback_v1')).toBeNull();
  });

  it('5. Failed migration preserves pendingMigration so subsequent retry commits cleanly', async () => {
    await saveCustomPacks([samplePack]);

    const backing = new Map<string, unknown>();
    const failStats = installRealisticMockIndexedDB({
      abortWriteTransactionAfterPut: true,
      backingMap: backing
    });

    const firstAttempt = await loadAllAppData();
    expect(firstAttempt.customPacks).toEqual([samplePack]);
    expect(failStats.txAbortCount).toBe(1);
    expect(backing.has('customPacks')).toBe(false);
    // Fallback flag must still exist for retry
    expect(window.localStorage.getItem('desi_imposter_idb_fallback_v1')).not.toBeNull();

    // Retry when IDB writes succeed
    closeStorageConnection();
    const okStats = installRealisticMockIndexedDB({
      abortWriteTransactionAfterPut: false,
      backingMap: backing
    });
    const retryResult = await loadAllAppData();
    expect(retryResult.customPacks).toEqual([samplePack]);
    expect(okStats.txCompleteCount).toBeGreaterThanOrEqual(1);
    expect(backing.get('customPacks')).toEqual([samplePack]);
    expect(window.localStorage.getItem('desi_imposter_idb_fallback_v1')).toBeNull();
  });

  it('6. Read transaction failure falls back to localStorage/memory without overwriting valid IDB records', async () => {
    const backing = new Map<string, unknown>();
    backing.set('customPacks', [samplePack]);

    // First write to localStorage fallback while IDB was down, then IDB reads fail
    await saveUsedWordHistory({ 'cricket-sports': ['sport_001'] });
    installRealisticMockIndexedDB({ failReads: true, backingMap: backing });

    const loaded = await loadAllAppData();
    expect(loaded.usedWordHistory).toEqual({ 'cricket-sports': ['sport_001'] });
    // Existing IDB record was untouched
    expect(backing.get('customPacks')).toEqual([samplePack]);
  });

  it('7. Write transaction failure and abort after put settles false and preserves fallback data', async () => {
    const backing = new Map<string, unknown>();
    const abortStats = installRealisticMockIndexedDB({
      abortWriteTransactionAfterPut: true,
      backingMap: backing
    });

    await saveUsedWordHistory({ bollywood: ['bolly_002'] });
    expect(abortStats.txAbortCount).toBe(1);
    expect(backing.has('usedWordHistory')).toBe(false);

    // Also test request-level error (req.onerror triggers tx.abort in storage.ts)
    closeStorageConnection();
    const errStats = installRealisticMockIndexedDB({
      failWriteRequestForKey: 'customPacks',
      backingMap: backing
    });
    await saveCustomPacks([samplePack]);
    expect(errStats.reqErrorCount).toBe(1);
    expect(errStats.txAbortCount + errStats.txErrorCount).toBe(1);
    expect(backing.has('customPacks')).toBe(false);

    const fallbackState = await loadAllAppData();
    expect(fallbackState.usedWordHistory).toEqual({ bollywood: ['bolly_002'] });
    expect(fallbackState.customPacks).toEqual([samplePack]);
  });

  it('9 & 10. Persists player groups, custom packs, word history, active session, and completed sessions without unnecessary localStorage writes', async () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');
    const backing = new Map<string, unknown>();
    installRealisticMockIndexedDB({ backingMap: backing });

    const active = createGameSession(sampleGroup.players, createDefaultGameConfig());
    const completed = { ...active, id: 'done_1', status: 'completed' as const };

    await savePlayerGroups([sampleGroup]);
    await saveCustomPacks([samplePack]);
    await saveUsedWordHistory({ animals: ['anim_001'] });
    await saveActiveSession(active);
    await saveCompletedSessions([completed]);

    // Normal IDB saves should NOT mirror large payloads to localStorage
    expect(setItemSpy).not.toHaveBeenCalled();

    resetInMemoryCacheForTests();
    installRealisticMockIndexedDB({ backingMap: backing });
    const reloaded = await loadAllAppData();
    expect(reloaded.playerGroups).toEqual([sampleGroup]);
    expect(reloaded.customPacks).toEqual([samplePack]);
    expect(reloaded.usedWordHistory).toEqual({ animals: ['anim_001'] });
    expect(reloaded.activeSession?.id).toBe(active.id);
    expect(reloaded.completedSessions[0].id).toBe('done_1');
  });

  it('11. Migrated data survives app reload and corrupted localStorage JSON does not destroy valid in-memory data', async () => {
    // Save in memory when localStorage is blocked, then simulate IDB returning to migrate
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Blocked');
    });
    await saveCustomPacks([samplePack]);

    // Put corrupted JSON into localStorage (bypassing spy) and check read fallback preserves memory
    setSpy.mockRestore();
    window.localStorage.setItem('desi_imposter_idb_fallback_v1', '{corrupted json!!!');

    const backing = new Map<string, unknown>();
    installRealisticMockIndexedDB({ backingMap: backing });
    const migrated = await loadAllAppData();
    expect(migrated.customPacks).toEqual([samplePack]);
    expect(backing.get('customPacks')).toEqual([samplePack]);

    // Full reload clearing RAM + localStorage reads cleanly from IndexedDB
    resetInMemoryCacheForTests();
    window.localStorage.clear();
    installRealisticMockIndexedDB({ backingMap: backing });
    const afterReload = await loadAllAppData();
    expect(afterReload.customPacks).toEqual([samplePack]);
  });
});

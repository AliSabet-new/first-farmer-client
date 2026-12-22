/**
 * Durable IndexedDB cache for public detail queries.
 * Entries are never expired or deleted — a key is overwritten only when
 * a successful fetch delivers new data.
 */

import { isDurablePublicQueryKey } from "@/lib/idb/durable-public-query-key";

const DB_NAME = "avalkeshavarz-detail-cache";
const STORE_NAME = "queries";
const DB_VERSION = 1;

export type DurableQueryCacheEntry = {
  queryKey: unknown[];
  data: unknown;
  savedAt: number;
};

type StoredRecord = {
  key: string;
  queryKey: unknown[];
  data: unknown;
  savedAt: number;
};

const canUseIndexedDb = () =>
  typeof window !== "undefined" && typeof window.indexedDB !== "undefined";

const serializeQueryKey = (queryKey: readonly unknown[]) =>
  JSON.stringify(queryKey);

const openDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    if (!canUseIndexedDb()) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB open failed"));
  });

const withStore = async <T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> => {
  const db = await openDb();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);
    const request = run(store);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed"));

    tx.oncomplete = () => db.close();
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error("IndexedDB transaction failed"));
    };
  });
};

export const readAllDurableQueryCache = async (): Promise<
  DurableQueryCacheEntry[]
> => {
  if (!canUseIndexedDb()) return [];

  try {
    const records = await withStore<StoredRecord[]>("readonly", (store) =>
      store.getAll(),
    );

    return (records ?? [])
      .filter(
        (record) =>
          Array.isArray(record.queryKey) &&
          isDurablePublicQueryKey(record.queryKey),
      )
      .map((record) => ({
        queryKey: record.queryKey,
        data: record.data,
        savedAt: record.savedAt,
      }));
  } catch {
    return [];
  }
};

export const readDurableQueryCache = async (
  queryKey: readonly unknown[],
): Promise<DurableQueryCacheEntry | null> => {
  if (!canUseIndexedDb()) return null;
  if (!isDurablePublicQueryKey(queryKey)) return null;

  try {
    const record = await withStore<StoredRecord | undefined>(
      "readonly",
      (store) => store.get(serializeQueryKey(queryKey)),
    );

    if (!record || !Array.isArray(record.queryKey)) return null;

    return {
      queryKey: record.queryKey,
      data: record.data,
      savedAt: record.savedAt,
    };
  } catch {
    return null;
  }
};

/** Overwrite a key. Never deletes. Failed writes leave the previous record. */
export const writeDurableQueryCache = async (
  queryKey: readonly unknown[],
  data: unknown,
): Promise<void> => {
  if (!canUseIndexedDb()) return;
  if (!isDurablePublicQueryKey(queryKey)) return;
  if (data === undefined || data === null) return;

  try {
    const record: StoredRecord = {
      key: serializeQueryKey(queryKey),
      queryKey: [...queryKey],
      data,
      savedAt: Date.now(),
    };

    await withStore("readwrite", (store) => store.put(record));
  } catch {
    // Quota / private mode — keep whatever is already stored.
  }
};

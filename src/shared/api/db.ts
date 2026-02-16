const DB_NAME = "fit-tracker";
const DB_VERSION = 2;

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("meals")) {
        const store = db.createObjectStore("meals", { keyPath: "id", autoIncrement: true });
        store.createIndex("by_date", "date", { unique: false });
      }

      if (!db.objectStoreNames.contains("activities")) {
        const store = db.createObjectStore("activities", { keyPath: "id", autoIncrement: true });
        store.createIndex("by_date", "date", { unique: false });
      }

      if (!db.objectStoreNames.contains("weights")) {
        db.createObjectStore("weights", { keyPath: "date" });
      }

      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
  });
}

async function withStore<T>(
  storeName: string,
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => T
): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const result = callback(store);
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
  });
}

export function getAll<T>(storeName: string): Promise<T[]> {
  return withStore(storeName, "readonly", (store) =>
    new Promise<T[]>((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve((request.result as T[]) || []);
      request.onerror = () => reject(request.error);
    })
  );
}

export function addRecord<T>(storeName: string, value: T): Promise<number> {
  return withStore(storeName, "readwrite", (store) => store.add(value) as unknown as number);
}

export function putRecord<T>(storeName: string, value: T): Promise<void> {
  return withStore(storeName, "readwrite", (store) => {
    store.put(value);
  });
}

export function deleteRecord(storeName: string, key: IDBValidKey): Promise<void> {
  return withStore(storeName, "readwrite", (store) => {
    store.delete(key);
  });
}

export async function getSettings<T>(): Promise<T | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("settings", "readonly");
    const store = tx.objectStore("settings");
    const request = store.get("settings");
    request.onsuccess = () => resolve((request.result as T) || null);
    request.onerror = () => reject(request.error);
  });
}

export async function saveSettings<T extends { id?: string }>(value: T): Promise<void> {
  return putRecord("settings", { ...value, id: "settings" });
}

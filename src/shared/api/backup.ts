import type { ActivityEntry, MealEntry, Settings, WeightEntry } from "@/shared/types";
import { addRecord, getAll, openDB, saveSettings } from "@/shared/api/db";
import type { BackupData } from "@/features/settings/ui/SettingsPage";

export async function importBackup(data: BackupData) {
  const db = await openDB();
  await Promise.all([
    clearStore(db, "meals"),
    clearStore(db, "activities"),
    clearStore(db, "weights")
  ]);

  await saveSettings(data.settings as Settings);

  await Promise.all([
    ...data.meals.map((meal) => addRecord<MealEntry>("meals", meal)),
    ...data.activities.map((activity) => addRecord<ActivityEntry>("activities", activity)),
    ...data.weights.map((weight) => addRecord<WeightEntry>("weights", weight))
  ]);
}

export async function resetAllData() {
  const db = await openDB();
  await Promise.all([
    clearStore(db, "meals"),
    clearStore(db, "activities"),
    clearStore(db, "weights"),
    clearStore(db, "settings")
  ]);
}

async function clearStore(db: IDBDatabase, storeName: string) {
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    store.clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getBackupPayload(): Promise<BackupData> {
  const [settings, meals, activities, weights] = await Promise.all([
    getAll<Settings>("settings"),
    getAll<MealEntry>("meals"),
    getAll<ActivityEntry>("activities"),
    getAll<WeightEntry>("weights")
  ]);

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: settings?.[0] as Settings,
    meals,
    activities,
    weights
  };
}

import * as SQLite from "expo-sqlite";
import type { UserProfile } from "../types/profile";

const dbPromise = SQLite.openDatabaseAsync("avatarchat.db");

export async function initProfileDatabase() {
  const db = await dbPromise;

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY NOT NULL,
      data TEXT NOT NULL
    );
  `);
}

export async function getUserProfile(): Promise<UserProfile | null> {
  await initProfileDatabase();

  const db = await dbPromise;

  const row = await db.getFirstAsync<{ data: string }>(
    "SELECT data FROM user_profile LIMIT 1"
  );

  if (!row) return null;

  return JSON.parse(row.data) as UserProfile;
}

export async function saveUserProfile(profile: UserProfile) {
  await initProfileDatabase();

  const db = await dbPromise;

  await db.runAsync(
    `INSERT OR REPLACE INTO user_profile (id, data)
     VALUES (?, ?)`,
    profile.id,
    JSON.stringify(profile)
  );
}

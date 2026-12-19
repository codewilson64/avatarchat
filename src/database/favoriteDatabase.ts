import * as SQLite from "expo-sqlite";

const dbPromise = SQLite.openDatabaseAsync("avatarchat.db");

async function getDatabase() {
  return dbPromise;
}

export async function initFavoriteDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS favorite_characters (
      character_id TEXT PRIMARY KEY NOT NULL,
      created_at INTEGER NOT NULL
    );
  `);
}

export async function getFavoriteIds(): Promise<string[]> {
  await initFavoriteDatabase();

  const db = await getDatabase();

  const rows = await db.getAllAsync<{ character_id: string }>(
    `SELECT character_id
     FROM favorite_characters
     ORDER BY created_at DESC`
  );

  return rows.map((row) => row.character_id);
}

export async function isFavorite(
  characterId: string
): Promise<boolean> {
  await initFavoriteDatabase();

  const db = await getDatabase();

  const result = await db.getFirstAsync<{ character_id: string }>(
    `SELECT character_id
     FROM favorite_characters
     WHERE character_id = ?`,
    characterId
  );

  return !!result;
}

export async function addFavorite(characterId: string) {
  await initFavoriteDatabase();

  const db = await getDatabase();

  await db.runAsync(
    `INSERT OR IGNORE INTO favorite_characters
     (character_id, created_at)
     VALUES (?, ?)`,
    characterId,
    Date.now()
  );
}

export async function removeFavorite(characterId: string) {
  await initFavoriteDatabase();

  const db = await getDatabase();

  await db.runAsync(
    `DELETE FROM favorite_characters
     WHERE character_id = ?`,
    characterId
  );
}

export async function toggleFavorite(
  characterId: string
): Promise<boolean> {
  const favorite = await isFavorite(characterId);

  if (favorite) {
    await removeFavorite(characterId);
    return false;
  }

  await addFavorite(characterId);
  return true;
}

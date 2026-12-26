import * as SQLite from "expo-sqlite";
import type { ChatMessage, RecentChat } from "../types/chat";

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function getDatabase() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("avatarchat.db");
  }

  return dbPromise;
}

export async function initChatDatabase() {
  const db = await getDatabase();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY NOT NULL,
      character_id TEXT NOT NULL,
      sender TEXT NOT NULL CHECK(sender IN ('user', 'character')),
      text TEXT NOT NULL,
      time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'read'
        CHECK(status IN ('pending', 'read')),
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_chat_messages_character
    ON chat_messages(character_id, created_at);
  `);

  // Migration: Add status column to existing databases.
  const columns = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(chat_messages)"
  );

  const hasStatusColumn = columns.some(
    (column) => column.name === "status"
  );

  if (!hasStatusColumn) {
    await db.execAsync(`
      ALTER TABLE chat_messages
      ADD COLUMN status TEXT NOT NULL DEFAULT 'read';
    `);
  }
}

export async function getChatMessages(
  characterId: string,
  initialMessages: ChatMessage[] = []
): Promise<ChatMessage[]> {
  await initChatDatabase();

  const db = await getDatabase();

  // Insert initial messages if they don't exist.
  for (let i = 0; i < initialMessages.length; i++) {
    const message = initialMessages[i];

    await db.runAsync(
      `INSERT OR IGNORE INTO chat_messages
       (id, character_id, sender, text, time, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      `${characterId}-seed-${message.id}`,
      characterId,
      message.sender,
      message.text,
      message.time,
      message.status ?? "read",
      i + 1
    );
  }

  return db.getAllAsync<ChatMessage>(
    `SELECT id, sender, text, time, status
     FROM chat_messages
     WHERE character_id = ?
     ORDER BY created_at ASC`,
    characterId
  );
}

export async function saveChatMessage(
  characterId: string,
  message: ChatMessage
) {
  await initChatDatabase();

  const db = await getDatabase();

  await db.runAsync(
    `INSERT INTO chat_messages
     (id, character_id, sender, text, time, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    message.id,
    characterId,
    message.sender,
    message.text,
    message.time,
    message.status ?? "read",
    Date.now()
  );
}

export async function updateChatMessageStatus(
  messageId: string,
  status: "pending" | "read"
) {
  await initChatDatabase();

  const db = await getDatabase();

  await db.runAsync(
    `UPDATE chat_messages
     SET status = ?
     WHERE id = ?`,
    status,
    messageId
  );
}

export async function getRecentChats(): Promise<RecentChat[]> {
  await initChatDatabase();

  const db = await getDatabase();

  return db.getAllAsync<RecentChat>(`
    SELECT
      m.character_id,
      m.text,
      m.sender,
      m.time,
      m.created_at
    FROM chat_messages m
    INNER JOIN (
      SELECT
        character_id,
        MAX(created_at) AS latest_message
      FROM chat_messages
      GROUP BY character_id
    ) latest
      ON m.character_id = latest.character_id
      AND m.created_at = latest.latest_message
    ORDER BY m.created_at DESC
  `);
}

export async function clearAllConversations() {
  await initChatDatabase();

  const db = await getDatabase();

  await db.runAsync("DELETE FROM chat_messages");

  console.log("All conversations deleted from SQLite.");
}

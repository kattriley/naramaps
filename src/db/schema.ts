import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('naramaps.db');
    await runMigrations(db);
  }
  return db;
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS regions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      downloaded_at INTEGER NOT NULL,
      size_bytes INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pins (
      id TEXT PRIMARY KEY,
      region_id TEXT NOT NULL,
      name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      category TEXT NOT NULL DEFAULT 'custom',
      notes TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS guide_content (
      id TEXT PRIMARY KEY,
      region_id TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('attraction','restaurant','transport','phrase')),
      title TEXT NOT NULL,
      description TEXT,
      latitude REAL,
      longitude REAL,
      data TEXT,
      FOREIGN KEY (region_id) REFERENCES regions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_pins_region ON pins(region_id);
    CREATE INDEX IF NOT EXISTS idx_guide_region ON guide_content(region_id);
  `);
}

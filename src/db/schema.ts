import { database } from "./client";

export function initializeDatabase() {
  database.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS session_types (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      color_hex TEXT NOT NULL,
      is_rest INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL,
      type_id TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('focus', 'rest')),
      date_key TEXT NOT NULL,
      started_at INTEGER,
      ended_at INTEGER,
      planned_seconds INTEGER NOT NULL DEFAULT 0,
      actual_seconds INTEGER NOT NULL DEFAULT 0,
      completed INTEGER NOT NULL DEFAULT 1,
      note TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'timer' CHECK (source IN ('timer', 'manual')),
      FOREIGN KEY (type_id) REFERENCES session_types(id)
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_date_key ON sessions(date_key);
    CREATE INDEX IF NOT EXISTS idx_sessions_type_id ON sessions(type_id);
  `);

  const seed = database.getFirstSync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'seed_version'",
  );
  if (seed?.value !== "4") {
    database.execSync(`
      DELETE FROM sessions;
      DELETE FROM session_types;
    `);

    const types = [
      ["focus", "Focus", "#F59E0B", 0, 0],
      ["study", "Study", "#6366F1", 0, 1],
      ["reading", "Reading", "#FB7185", 0, 2],
      ["coding", "Coding", "#38BDF8", 0, 3],
      ["rest", "Rest", "#14B8A6", 1, 4],
      ["general", "General", "#94A3B8", 0, -1],
    ];
    for (const type of types) {
      database.runSync(
        "INSERT INTO session_types (id, name, color_hex, is_rest, sort_order) VALUES (?, ?, ?, ?, ?)",
        type,
      );
    }

    database.runSync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_version', '4')",
    );
  }
}

/** Removes app-generated records and restores the built-in session types. */
export function resetDatabase() {
  database.execSync(`
    DELETE FROM sessions;
    DELETE FROM session_types;
    DELETE FROM app_meta;
  `);
  initializeDatabase();
}

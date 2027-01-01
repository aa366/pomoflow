import { database } from "./client";

export function initializeDatabase() {
  database.execSync(`
    PRAGMA foreign_keys = ON;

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

  const count = database.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM session_types",
  );
  if (count?.count === 0) {
    const types = [
      ["work", "Work", "#F59E0B", 0, 0],
      ["study", "Study", "#6366F1", 0, 1],
      ["reading", "Reading", "#FB7185", 0, 2],
      ["coding", "Coding", "#38BDF8", 0, 3],
      ["rest", "Rest", "#14B8A6", 1, 4],
    ];
    for (const type of types) {
      database.runSync(
        "INSERT INTO session_types (id, name, color_hex, is_rest, sort_order) VALUES (?, ?, ?, ?, ?)",
        type,
      );
    }
  }

  const sessionCount = database.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM sessions",
  );
  if (sessionCount?.count === 0) {
    const mockSessions = [
      ["log-1", "work", "2027-01-01", 9000, "Finished the project outline and reviewed tomorrow's launch checklist."],
      ["log-2", "rest", "2027-01-01", 1800, "Lunch walk and a short stretching break."],
      ["log-3", "study", "2026-12-31", 5400, "Read about distributed consensus and wrote a few notes on Raft."],
      ["log-4", "coding", "2026-12-30", 7200, "Moved the timer screen to Expo Router components and fixed navigation."],
      ["log-5", "reading", "2026-12-29", 2880, "Chapters 7-8 of Clean Architecture."],
      ["log-6", "work", "2026-12-28", 5400, "Reviewed the design screens and collected final UI corrections."],
      ["log-7", "coding", "2026-12-27", 4500, "Debugged the weekly chart layout at smaller screen widths."],
      ["log-8", "rest", "2026-12-26", 2700, "Coffee with a friend and a screen-free afternoon."],
    ];
    for (const [id, typeId, date, seconds, note] of mockSessions) {
      database.runSync(
        `INSERT INTO sessions
          (id, type_id, mode, date_key, planned_seconds, actual_seconds, completed, note, source)
         VALUES (?, ?, 'focus', ?, ?, ?, 1, ?, 'manual')`,
        [id, typeId, date, seconds, seconds, note],
      );
    }
  }
}

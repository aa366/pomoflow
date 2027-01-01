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
  if (seed?.value !== "3") {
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

    const typeNames = ["focus", "study", "coding", "reading", "rest"];
    const notes = [
      "Cleared inbox and planned the next tasks",
      "Reviewed project notes and set priorities",
      "Completed a focused implementation block",
      "Read a chapter and captured key takeaways",
      "Walked away from the screen for a short reset",
      "Finished documentation and a code review",
      "Practiced a skill with a small exercise",
      "Cleaned up the workspace and notes",
    ];
    const start = new Date(2025, 5, 1);
    const end = new Date();
    let seedIndex = 0;
    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      const day = cursor.getDay();
      const month = cursor.getMonth();
      const pattern = (seedIndex * 7 + month * 3 + day) % 17;
      if (pattern === 0 || pattern === 9) {
        seedIndex += 1;
        continue;
      }

      const countToday = pattern % 5 === 1 ? 3 : pattern % 3 === 0 ? 2 : 1;
      for (let sessionIndex = 0; sessionIndex < countToday; sessionIndex += 1) {
        const isRest = pattern % 7 === 2 && sessionIndex === countToday - 1;
        const typeId = isRest
          ? "rest"
          : typeNames[(seedIndex + sessionIndex) % (typeNames.length - 1)];
        const baseMinutes = typeId === "rest"
          ? 10 + ((seedIndex + sessionIndex) % 20)
          : 25 + ((seedIndex * 5 + sessionIndex * 15) % 76);
        const seconds = baseMinutes * 60;
        const dateKey = [
          cursor.getFullYear(),
          `${cursor.getMonth() + 1}`.padStart(2, "0"),
          `${cursor.getDate()}`.padStart(2, "0"),
        ].join("-");
        const note = notes[(seedIndex + sessionIndex) % notes.length];
        database.runSync(
          `INSERT INTO sessions
            (id, type_id, mode, date_key, planned_seconds, actual_seconds, completed, note, source)
           VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'manual')`,
          [
            `seed-${dateKey}-${sessionIndex}`,
            typeId,
            typeId === "rest" ? "rest" : "focus",
            dateKey,
            seconds,
            seconds,
            note,
          ],
        );
      }
      seedIndex += 1;
    }

    database.runSync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_version', '3')",
    );
  }
}

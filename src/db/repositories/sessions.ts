import { database } from "../client";
import type { SessionLogEntry } from "../../types/log";

type Row = {
  id: string;
  type_id: string;
  date_key: string;
  actual_seconds: number;
  note: string;
  source: "timer" | "manual";
};

export function getSessions(): SessionLogEntry[] {
  const rows = database.getAllSync<Row>(
    "SELECT id, type_id, date_key, actual_seconds, note, source FROM sessions ORDER BY date_key DESC, rowid DESC",
  );
  return rows.map((row) => ({
    id: row.id,
    date: row.date_key,
    typeId: row.type_id,
    hours: row.actual_seconds / 3600,
    note: row.note,
    source: row.source,
  }));
}

export function addSession(entry: SessionLogEntry) {
  const type = database.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM session_types WHERE id = ?",
    [entry.typeId],
  );
  const typeId = type?.count ? entry.typeId : "general";
  database.runSync(
    `INSERT OR REPLACE INTO sessions
      (id, type_id, mode, date_key, planned_seconds, actual_seconds, completed, note, source)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, 'manual')`,
    [
      entry.id,
      typeId,
      "focus",
      entry.date,
      Math.round(entry.hours * 3600),
      Math.round(entry.hours * 3600),
      entry.note,
    ],
  );
}

export function addTimerSession(params: {
  id: string;
  typeId: string;
  mode: "focus" | "rest";
  date: string;
  startedAt: number;
  endedAt: number;
  plannedSeconds: number;
  actualSeconds: number;
  note: string;
}) {
  const type = database.getFirstSync<{ count: number }>(
    "SELECT COUNT(*) AS count FROM session_types WHERE id = ?",
    [params.typeId],
  );
  const typeId = type?.count ? params.typeId : "general";
  database.runSync(
    `INSERT OR REPLACE INTO sessions
      (id, type_id, mode, date_key, started_at, ended_at, planned_seconds, actual_seconds, completed, note, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'timer')`,
    [
      params.id,
      typeId,
      params.mode,
      params.date,
      params.startedAt,
      params.endedAt,
      params.plannedSeconds,
      params.actualSeconds,
      params.note,
    ],
  );
}

export function removeSession(id: string) {
  database.runSync("DELETE FROM sessions WHERE id = ?", [id]);
}

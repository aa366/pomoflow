import { database } from "../client";

export type PeriodStats = {
  workedSeconds: number;
  restSeconds: number;
  byType: { typeId: string; seconds: number }[];
};

export function getPeriodStats(startDate: string, endDate: string): PeriodStats {
  const totals = database.getFirstSync<{ worked: number; rested: number }>(
    `SELECT
       COALESCE(SUM(CASE WHEN st.is_rest = 0 THEN s.actual_seconds ELSE 0 END), 0) AS worked,
       COALESCE(SUM(CASE WHEN st.is_rest = 1 THEN s.actual_seconds ELSE 0 END), 0) AS rested
     FROM sessions s
     JOIN session_types st ON st.id = s.type_id
     WHERE s.date_key >= ? AND s.date_key <= ?`,
    [startDate, endDate],
  );
  const byType = database.getAllSync<{ type_id: string; seconds: number }>(
    `SELECT type_id, SUM(actual_seconds) AS seconds
     FROM sessions
     WHERE date_key >= ? AND date_key <= ?
     GROUP BY type_id
     ORDER BY seconds DESC`,
    [startDate, endDate],
  );
  return {
    workedSeconds: totals?.worked ?? 0,
    restSeconds: totals?.rested ?? 0,
    byType: byType.map((row) => ({ typeId: row.type_id, seconds: row.seconds })),
  };
}

export function getDailyStats(startDate: string, endDate: string) {
  const rows = database.getAllSync<{ date_key: string; worked: number; rested: number }>(
    `SELECT
       s.date_key,
       COALESCE(SUM(CASE WHEN st.is_rest = 0 THEN s.actual_seconds ELSE 0 END), 0) AS worked,
       COALESCE(SUM(CASE WHEN st.is_rest = 1 THEN s.actual_seconds ELSE 0 END), 0) AS rested
     FROM sessions s
     JOIN session_types st ON st.id = s.type_id
     WHERE s.date_key >= ? AND s.date_key <= ?
     GROUP BY s.date_key
     ORDER BY s.date_key ASC`,
    [startDate, endDate],
  );
  return rows;
}

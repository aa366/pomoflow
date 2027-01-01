import { database } from "../client";
import type { SessionType } from "../../types/app";

type Row = { id: string; name: string; color_hex: string; is_rest: number };

export function getSessionTypes(includeGeneral = false): SessionType[] {
  const rows = database.getAllSync<Row>(
    includeGeneral
      ? "SELECT id, name, color_hex, is_rest FROM session_types ORDER BY sort_order ASC"
      : "SELECT id, name, color_hex, is_rest FROM session_types WHERE id != 'general' ORDER BY sort_order ASC",
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color_hex,
    isRest: row.is_rest === 1,
  }));
}

export function addSessionType(type: SessionType) {
  const order = database.getFirstSync<{ count: number }>("SELECT COUNT(*) AS count FROM session_types");
  database.runSync(
    "INSERT INTO session_types (id, name, color_hex, is_rest, sort_order) VALUES (?, ?, ?, ?, ?)",
    [type.id, type.name, type.color, type.isRest ? 1 : 0, order?.count ?? 0],
  );
}

export function removeSessionType(id: string) {
  if (id === "general") return;
  database.runSync(
    "UPDATE sessions SET type_id = 'general' WHERE type_id = ?",
    [id],
  );
  database.runSync("DELETE FROM session_types WHERE id = ?", [id]);
}

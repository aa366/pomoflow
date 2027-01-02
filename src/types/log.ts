export type SessionLogEntry = {
  id: string;
  date: string;
  typeId: string;
  hours: number;
  note: string;
  source?: "timer" | "manual";
};

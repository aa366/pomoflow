export type SessionLogEntry = {
  date: string;
  type: "Work" | "Rest" | "Study" | "Coding" | "Reading";
  hours: number;
  note: string;
};

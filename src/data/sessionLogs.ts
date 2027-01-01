import type { SessionLogEntry } from "../types/log";

export const sessionLogs: SessionLogEntry[] = [
  { date: "Jan 01", type: "Work", hours: 2.5, note: "Q1 product roadmap" },
  { date: "Jan 01", type: "Rest", hours: 0.5, note: "Walk outside & stretch" },
  { date: "Dec 31", type: "Study", hours: 1.5, note: "Distributed systems ch. 4" },
  { date: "Dec 30", type: "Coding", hours: 2, note: "Expo Router migration" },
  { date: "Dec 29", type: "Reading", hours: 0.8, note: "Clean Architecture notes" },
  { date: "Dec 28", type: "Work", hours: 1.5, note: "Design QA" },
];

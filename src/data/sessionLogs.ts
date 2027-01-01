import type { SessionLogEntry } from "../types/log";

export const sessionLogs: SessionLogEntry[] = [
  { id: "log-1", date: "2027-01-01", typeId: "work", hours: 2.5, note: "Finished the project outline and reviewed tomorrow's launch checklist." },
  { id: "log-2", date: "2027-01-01", typeId: "rest", hours: 0.5, note: "Lunch walk and a short stretching break." },
  { id: "log-3", date: "2026-12-31", typeId: "study", hours: 1.5, note: "Read about distributed consensus and wrote a few notes on Raft." },
  { id: "log-4", date: "2026-12-30", typeId: "coding", hours: 2, note: "Moved the timer screen to Expo Router components and fixed navigation." },
  { id: "log-5", date: "2026-12-29", typeId: "reading", hours: 0.8, note: "Chapters 7-8 of Clean Architecture." },
  { id: "log-6", date: "2026-12-28", typeId: "work", hours: 1.5, note: "Reviewed the design screens and collected final UI corrections." },
  { id: "log-7", date: "2026-12-27", typeId: "coding", hours: 1.25, note: "Debugged the weekly chart layout at smaller screen widths." },
  { id: "log-8", date: "2026-12-26", typeId: "rest", hours: 0.75, note: "Coffee with a friend and a screen-free afternoon." },
];

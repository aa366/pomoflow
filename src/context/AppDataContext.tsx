import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SessionLogEntry } from "../types/log";
import type { SessionType } from "../types/app";
import type { TimerSession } from "../types/timer";
import { initializeDatabase } from "../db/schema";
import { getSessionTypes, addSessionType as addDbSessionType, removeSessionType as removeDbSessionType } from "../db/repositories/sessionTypes";
import { getSessions, addSession } from "../db/repositories/sessions";

const defaultSessions: TimerSession[] = [
  { id: "focus", name: "Focus", minutes: 25, isBreak: false },
  { id: "short-break", name: "Short break", minutes: 5, isBreak: true },
  { id: "long-break", name: "Long break", minutes: 15, isBreak: true },
];

type AppDataContextValue = {
  sessionTypes: SessionType[];
  timerSessions: TimerSession[];
  logs: SessionLogEntry[];
  addSessionType: (type: SessionType) => void;
  removeSessionType: (id: string) => void;
  addTimerSession: (session: TimerSession) => void;
  removeTimerSession: (id: string) => void;
  addLog: (entry: SessionLogEntry) => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [timerSessions, setTimerSessions] = useState(defaultSessions);
  const [logs, setLogs] = useState<SessionLogEntry[]>([]);

  useEffect(() => {
    initializeDatabase();
    Promise.resolve().then(() => {
      setSessionTypes(getSessionTypes());
      setLogs(getSessions());
    });
  }, []);

  const value = useMemo<AppDataContextValue>(() => ({
    sessionTypes,
    timerSessions,
    logs,
    addSessionType: (type) => {
      addDbSessionType(type);
      setSessionTypes(getSessionTypes());
    },
    removeSessionType: (id) => {
      removeDbSessionType(id);
      setSessionTypes(getSessionTypes());
    },
    addTimerSession: (session) => setTimerSessions((current) => [...current, session]),
    removeTimerSession: (id) => setTimerSessions((current) => current.filter((item) => item.id !== id)),
    addLog: (entry) => {
      addSession(entry);
      setLogs(getSessions());
    },
  }), [sessionTypes, timerSessions, logs]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const value = useContext(AppDataContext);
  if (!value) throw new Error("useAppData must be used inside AppDataProvider");
  return value;
}

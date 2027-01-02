import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { SessionLogEntry } from "../types/log";
import type { SessionType } from "../types/app";
import type { TimerSession } from "../types/timer";
import { initializeDatabase, resetDatabase } from "../db/schema";
import { getSessionTypes, addSessionType as addDbSessionType, removeSessionType as removeDbSessionType } from "../db/repositories/sessionTypes";
import { getSessions, addSession, addTimerSession, removeSession } from "../db/repositories/sessions";
import { useAppStore } from "../store/appStore";

type AppDataContextValue = {
  sessionTypes: SessionType[];
  managedTypes: SessionType[];
  timerSessions: TimerSession[];
  logs: SessionLogEntry[];
  addSessionType: (type: SessionType) => void;
  removeSessionType: (id: string) => void;
  addTimerSession: (session: TimerSession) => void;
  removeTimerSession: (id: string) => void;
  addLog: (entry: SessionLogEntry) => void;
  addCompletedTimerSession: (params: {
    id: string;
    typeId: string;
    mode: "focus" | "rest";
    date: string;
    startedAt: number;
    endedAt: number;
    plannedSeconds: number;
    actualSeconds: number;
    note: string;
  }) => void;
  removeLog: (id: string) => void;
  resetAppData: () => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [sessionTypes, setSessionTypes] = useState<SessionType[]>([]);
  const [managedTypes, setManagedTypes] = useState<SessionType[]>([]);
  const durations = useAppStore((state) => state.durations);
  const [customTimerSessions, setCustomTimerSessions] = useState<TimerSession[]>([]);
  const timerSessions = useMemo<TimerSession[]>(() => [
    { id: "focus", name: "Focus", minutes: durations.Focus, isBreak: false },
    { id: "short-break", name: "Short Break", minutes: durations["Short Break"], isBreak: true },
    { id: "long-break", name: "Long Break", minutes: durations["Long Break"], isBreak: true },
    ...customTimerSessions,
  ], [durations, customTimerSessions]);
  const [logs, setLogs] = useState<SessionLogEntry[]>([]);

  useEffect(() => {
    initializeDatabase();
    Promise.resolve().then(() => {
      setSessionTypes(getSessionTypes());
      setManagedTypes(getSessionTypes(true));
      setLogs(getSessions());
    });
  }, []);

  const value = useMemo<AppDataContextValue>(() => ({
    sessionTypes,
    timerSessions,
    logs,
    managedTypes,
    addSessionType: (type) => {
      if (type.id === "general" || type.name.trim().toLowerCase() === "general") return;
      addDbSessionType(type);
      setSessionTypes(getSessionTypes());
      setManagedTypes(getSessionTypes(true));
    },
    removeSessionType: (id) => {
      removeDbSessionType(id);
      setSessionTypes(getSessionTypes());
      setManagedTypes(getSessionTypes(true));
    },
    addTimerSession: (session) => setCustomTimerSessions((current) => [...current, session]),
    removeTimerSession: (id) => setCustomTimerSessions((current) => current.filter((item) => item.id !== id)),
    addLog: (entry) => {
      addSession(entry);
      setLogs(getSessions());
    },
    addCompletedTimerSession: (params) => {
      addTimerSession(params);
      setLogs(getSessions());
    },
    removeLog: (id) => {
      removeSession(id);
      setLogs(getSessions());
    },
    resetAppData: () => {
      resetDatabase();
      setCustomTimerSessions([]);
      setSessionTypes(getSessionTypes());
      setManagedTypes(getSessionTypes(true));
      setLogs(getSessions());
    },
  }), [sessionTypes, managedTypes, timerSessions, logs]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const value = useContext(AppDataContext);
  if (!value) throw new Error("useAppData must be used inside AppDataProvider");
  return value;
}

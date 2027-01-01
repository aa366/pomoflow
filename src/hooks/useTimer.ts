import { AppState } from "react-native";
import { useEffect } from "react";
import type { TimerSession } from "../types/timer";
import { useAppData } from "../context/AppDataContext";
import { useTimerStore } from "../store/timerStore";
import * as Notifications from "expo-notifications";

export function useTimer() {
  const { timerSessions, addTimerSession, removeTimerSession } = useAppData();
  const selectedSessionId = useTimerStore((state) => state.selectedSessionId);
  const remainingSeconds = useTimerStore((state) => state.remainingSeconds);
  const status = useTimerStore((state) => state.status);
  const reconcile = useTimerStore((state) => state.reconcile);
  const start = useTimerStore((state) => state.start);
  const pause = useTimerStore((state) => state.pause);
  const resetStore = useTimerStore((state) => state.reset);
  const setSelectedStore = useTimerStore((state) => state.setSelectedSession);
  const selected = timerSessions.find((session) => session.id === selectedSessionId) ?? timerSessions[0];

  useEffect(() => {
    if (status !== "running") return;
    const interval = setInterval(() => {
      reconcile();
    }, 250);
    return () => clearInterval(interval);
  }, [status, reconcile]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") reconcile();
    });
    return () => subscription.remove();
  }, [reconcile]);

  function choose(session: TimerSession) {
    setSelectedStore(session.id, session.minutes * 60);
  }

  function addSession(session: TimerSession) {
    addTimerSession(session);
  }

  function removeSession(id: string) {
    if (timerSessions.length <= 1) return;
    removeTimerSession(id);
    if (selected.id === id) {
      const next = timerSessions.find((session) => session.id !== id);
      if (next) choose(next);
    }
  }

  function toggle() {
    if (status === "running") {
      void Notifications.cancelScheduledNotificationAsync("wenut-timer-end");
      pause();
    } else if (remainingSeconds > 0) {
      start(selected.minutes * 60);
      const deadline = Date.now() + remainingSeconds * 1000;
      void Notifications.scheduleNotificationAsync({
        identifier: "wenut-timer-end",
        content: { title: "Wenut", body: `${selected.name} is complete.` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: deadline },
      });
    }
  }

  function reset() {
    resetStore(selected.minutes * 60);
  }

  function skip() {
    const currentIndex = timerSessions.findIndex((session) => session.id === selected.id);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % timerSessions.length;
    if (timerSessions[nextIndex]) choose(timerSessions[nextIndex]);
  }

  return {
    sessions: timerSessions,
    selected,
    secondsLeft: remainingSeconds,
    isRunning: status === "running",
    addSession,
    removeSession,
    choose,
    toggle,
    reset,
    skip,
  };
}

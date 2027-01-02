import { AppState, InteractionManager } from "react-native";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import type { TimerSession } from "../types/timer";
import { useAppData } from "../context/AppDataContext";
import { useTimerStore } from "../store/timerStore";
import { useAppStore } from "../store/appStore";
import * as Notifications from "expo-notifications";
import { playCompletionSound, stopCompletionSound } from "../lib/audio";
import {
  dismissTimerNotification,
  scheduleTimerNotification,
  sendTimerFinishedNotification,
} from "../lib/notifications";

export function useTimer() {
  // Data and timer state
  const { timerSessions, addTimerSession, removeTimerSession, addCompletedTimerSession } = useAppData();
  const selectedSessionId = useTimerStore((state) => state.selectedSessionId);
  const remainingSeconds = useTimerStore((state) => state.remainingSeconds);
  const status = useTimerStore((state) => state.status);
  const reconcile = useTimerStore((state) => state.reconcile);
  const start = useTimerStore((state) => state.start);
  const pause = useTimerStore((state) => state.pause);
  const resetStore = useTimerStore((state) => state.reset);
  const setSelectedStore = useTimerStore((state) => state.setSelectedSession);
  const consumeCompletion = useTimerStore((state) => state.consumeCompletion);
  const setActiveType = useTimerStore((state) => state.setActiveType);
  const completion = useTimerStore((state) => state.completion);
  const timerSoundUri = useAppStore((state) => state.timerSoundUri);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  const [appState, setAppState] = useState(AppState.currentState);
  const selected = timerSessions.find((session) => session.id === selectedSessionId) ?? timerSessions[0];

  // Reconcile once per second only while a countdown is actually running.
  useEffect(() => {
    if (status !== "running") return;
    const interval = setInterval(() => {
      reconcile();
    }, 1000);
    return () => clearInterval(interval);
  }, [status, reconcile]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setAppState(state);
      if (state === "active") reconcile();
    });
    return () => subscription.remove();
  }, [reconcile]);

  // Completion side effects run after UI interactions, so database and audio work cannot freeze the finished state.
  useEffect(() => {
    if (!completion) return;
    const completed = consumeCompletion();
    if (!completed) return;
    InteractionManager.runAfterInteractions(() => {
      const now = Date.now();
      addCompletedTimerSession({
        id: completed.id,
        typeId: completed.typeId,
        mode: completed.mode,
        date: format(now, "yyyy-MM-dd"),
        startedAt: now - completed.seconds * 1000,
        endedAt: now,
        plannedSeconds: completed.seconds,
        actualSeconds: completed.seconds,
        note: completed.note,
      });
      void playCompletionSound(timerSoundUri);
      if (notificationsEnabled) {
        void sendTimerFinishedNotification(selected.name);
      }
    });
  }, [completion, consumeCompletion, addCompletedTimerSession, timerSoundUri, selected.name, notificationsEnabled]);

  // Background notification updates
  useEffect(() => {
    if (!notificationsEnabled) {
      void dismissTimerNotification();
      return;
    }
    if (appState === "active") {
      void dismissTimerNotification();
      return;
    }
    const updateNotification = () => {
      const state = useTimerStore.getState();
      const seconds = state.remainingSeconds;
      if (state.status === "running") {
        if (seconds < 0) {
          const overtime = Math.ceil(Math.abs(seconds));
          const minutes = Math.floor(overtime / 60);
          const remainder = overtime % 60;
          void scheduleTimerNotification("Wenut", `${selected.name} • Overtime -${minutes}:${String(remainder).padStart(2, "0")}`);
        } else {
          const minutes = Math.floor(seconds / 60);
          const remainder = seconds % 60;
          void scheduleTimerNotification("Wenut", `${selected.name} • ${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")} remaining`);
        }
      } else if (state.status === "paused") {
        const minutes = Math.floor(Math.max(0, seconds) / 60);
        const remainder = Math.max(0, seconds) % 60;
        void scheduleTimerNotification("Wenut", `${selected.name} • Paused ${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`);
      } else {
        void dismissTimerNotification();
      }
    };
    updateNotification();
    if (status !== "running" && status !== "paused") return;
    const interval = setInterval(updateNotification, 15000);
    return () => clearInterval(interval);
  }, [status, selected.name, notificationsEnabled, appState]);

  // Notification actions
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      if (response.actionIdentifier === "wenut-close") {
        stopCompletionSound();
        resetStore(selected.minutes * 60);
        void dismissTimerNotification();
      } else if (response.actionIdentifier === "wenut-pause") {
        if (useTimerStore.getState().status === "running") {
          pause();
        } else if (remainingSeconds > 0) {
          start(selected.minutes * 60);
        }
      }
    });
    return () => subscription.remove();
  }, [pause, start, resetStore, remainingSeconds, selected.minutes]);

  function choose(session: TimerSession) {
    stopCompletionSound();
    setSelectedStore(session.id, session.minutes * 60, session.isBreak);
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
    if (remainingSeconds <= 0) {
      reset();
      return;
    }
    if (status === "running") {
      pause();
    } else if (remainingSeconds > 0) {
      stopCompletionSound();
      start(selected.minutes * 60);
    }
  }

  function reset() {
    stopCompletionSound();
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
    setActiveType,
    stopAlarm: stopCompletionSound,
  };
}

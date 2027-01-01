import { AppState } from "react-native";
import { useEffect, useRef, useState } from "react";
import type { TimerSession } from "../types/timer";

export const defaultSessions: TimerSession[] = [
  { id: "focus", name: "Focus", minutes: 25, isBreak: false },
  { id: "short-break", name: "Short break", minutes: 5, isBreak: true },
  { id: "long-break", name: "Long break", minutes: 15, isBreak: true },
];

export function useTimer() {
  const [sessions, setSessions] = useState(defaultSessions);
  const [selected, setSelected] = useState(defaultSessions[0]);
  const [secondsLeft, setSecondsLeft] = useState(defaultSessions[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const deadline = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (deadline.current === null) return;
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        deadline.current = null;
        setIsRunning(false);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active" && isRunning && deadline.current !== null) {
        setSecondsLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      }
    });
    return () => subscription.remove();
  }, [isRunning]);

  function choose(session: TimerSession) {
    deadline.current = null;
    setIsRunning(false);
    setSelected(session);
    setSecondsLeft(session.minutes * 60);
  }

  function addSession(session: TimerSession) {
    setSessions((current) => [...current, session]);
  }

  function toggle() {
    if (isRunning) {
      if (deadline.current !== null) {
        setSecondsLeft(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      }
      deadline.current = null;
      setIsRunning(false);
      return;
    }
    if (secondsLeft === 0) return;
    deadline.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);
  }

  function reset() {
    deadline.current = null;
    setIsRunning(false);
    setSecondsLeft(selected.minutes * 60);
  }

  function skip() {
    const currentIndex = sessions.findIndex((session) => session.id === selected.id);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % sessions.length;
    choose(sessions[nextIndex]);
  }

  return {
    sessions,
    selected,
    secondsLeft,
    isRunning,
    addSession,
    choose,
    toggle,
    reset,
    skip,
  };
}

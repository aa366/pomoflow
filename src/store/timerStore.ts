import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type TimerStatus = "idle" | "running" | "paused" | "finished";

export type TimerCompletion = {
  id: string;
  typeId: string;
  mode: "focus" | "rest";
  seconds: number;
  note: string;
};

type TimerState = {
  selectedSessionId: string;
  remainingSeconds: number;
  endTimestamp: number | null;
  status: TimerStatus;
  draftNote: string;
  plannedSeconds: number;
  activeTypeId: string;
  completion: TimerCompletion | null;
  completionRecorded: boolean;
  setSelectedSession: (id: string, durationSeconds: number, isBreak?: boolean) => void;
  start: (durationSeconds: number) => void;
  pause: () => void;
  reset: (durationSeconds: number) => void;
  reconcile: () => void;
  setDraftNote: (note: string) => void;
  setActiveType: (typeId: string) => void;
  consumeCompletion: () => TimerCompletion | null;
  abortOnColdStart: (durationSeconds: number) => void;
  resetTimer: () => void;
};

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      // Persisted countdown state: the deadline is the source of truth.
      selectedSessionId: "focus",
      remainingSeconds: 25 * 60,
      endTimestamp: null,
      status: "idle",
      draftNote: "",
      plannedSeconds: 25 * 60,
      activeTypeId: "general",
      completion: null,
      completionRecorded: false,
      // Selecting a session stops the old countdown and prepares a fresh duration.
      setSelectedSession: (selectedSessionId, durationSeconds, isBreak = false) => set({
        selectedSessionId,
        remainingSeconds: durationSeconds,
        endTimestamp: null,
        status: "idle",
        plannedSeconds: durationSeconds,
        activeTypeId: isBreak ? "rest" : "general",
        completion: null,
        completionRecorded: false,
      }),
      // Starting uses the remaining duration and creates a wall-clock deadline.
      start: (durationSeconds) => {
        const remaining = get().remainingSeconds || durationSeconds;
        set({
          status: "running",
          endTimestamp: Date.now() + remaining * 1000,
          remainingSeconds: remaining,
          plannedSeconds: remaining > 0 ? get().plannedSeconds || durationSeconds : durationSeconds,
        });
      },
      pause: () => {
        const { endTimestamp } = get();
        const remaining = endTimestamp
          ? Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000))
          : get().remainingSeconds;
        set({ status: "paused", endTimestamp: null, remainingSeconds: remaining });
      },
      reset: (durationSeconds) => set({
        status: "idle",
        endTimestamp: null,
        remainingSeconds: durationSeconds,
        plannedSeconds: durationSeconds,
        completion: null,
        completionRecorded: false,
      }),
      // Reconcile against the deadline so background time and slow intervals stay accurate.
      reconcile: () => {
        const { status, endTimestamp } = get();
        if (status !== "running" || !endTimestamp) return;
        const remaining = Math.ceil((endTimestamp - Date.now()) / 1000);
        if (remaining <= 0) {
          const state = get();
          if (!state.completionRecorded) {
            set({
              remainingSeconds: remaining,
              status: "finished",
              completion: state.completion ?? {
                id: `timer-${Date.now()}`,
                typeId: state.activeTypeId,
                mode: state.selectedSessionId.includes("break") || state.activeTypeId === "rest" ? "rest" : "focus",
                seconds: state.plannedSeconds,
                note: state.draftNote,
              },
              completionRecorded: true,
            });
            return;
          }
          set({
            remainingSeconds: remaining,
            status: "finished",
          });
          return;
        }
        set({
          remainingSeconds: remaining,
          status: "running",
          endTimestamp,
        });
      },
      setDraftNote: (draftNote) => set({ draftNote }),
      setActiveType: (activeTypeId) => set({ activeTypeId }),
      consumeCompletion: () => {
        const completion = get().completion;
        if (completion) set({ completion: null });
        return completion;
      },
      abortOnColdStart: (durationSeconds) => set({
        status: "idle",
        endTimestamp: null,
        remainingSeconds: durationSeconds,
        plannedSeconds: durationSeconds,
        completion: null,
        completionRecorded: false,
      }),
      resetTimer: () => set({
        selectedSessionId: "focus",
        remainingSeconds: 25 * 60,
        endTimestamp: null,
        status: "idle",
        draftNote: "",
        plannedSeconds: 25 * 60,
        activeTypeId: "general",
        completion: null,
        completionRecorded: false,
      }),
    }),
    {
      name: "wenut-active-timer",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        selectedSessionId: state.selectedSessionId,
        remainingSeconds: state.remainingSeconds,
        endTimestamp: state.endTimestamp,
        status: state.status,
        draftNote: state.draftNote,
      }),
    },
  ),
);

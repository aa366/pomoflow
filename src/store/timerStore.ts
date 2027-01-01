import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type TimerStatus = "idle" | "running" | "paused";

type TimerState = {
  selectedSessionId: string;
  remainingSeconds: number;
  endTimestamp: number | null;
  status: TimerStatus;
  draftNote: string;
  setSelectedSession: (id: string, durationSeconds: number) => void;
  start: (durationSeconds: number) => void;
  pause: () => void;
  reset: (durationSeconds: number) => void;
  reconcile: () => void;
  setDraftNote: (note: string) => void;
};

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      selectedSessionId: "focus",
      remainingSeconds: 25 * 60,
      endTimestamp: null,
      status: "idle",
      draftNote: "",
      setSelectedSession: (selectedSessionId, durationSeconds) => set({
        selectedSessionId,
        remainingSeconds: durationSeconds,
        endTimestamp: null,
        status: "idle",
      }),
      start: (durationSeconds) => {
        const remaining = get().remainingSeconds || durationSeconds;
        set({
          status: "running",
          endTimestamp: Date.now() + remaining * 1000,
          remainingSeconds: remaining,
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
      }),
      reconcile: () => {
        const { status, endTimestamp } = get();
        if (status !== "running" || !endTimestamp) return;
        const remaining = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
        set({
          remainingSeconds: remaining,
          status: remaining === 0 ? "idle" : "running",
          endTimestamp: remaining === 0 ? null : endTimestamp,
        });
      },
      setDraftNote: (draftNote) => set({ draftNote }),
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

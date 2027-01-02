import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ThemeName } from "../theme/theme";

export type DurationName = "Focus" | "Short Break" | "Long Break";

type AppState = {
  theme: ThemeName;
  durations: Record<DurationName, number>;
  notificationsEnabled: boolean;
  timerSoundUri: string | null;
  timerSoundName: string;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
  setDuration: (name: DurationName, value: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setTimerSound: (uri: string | null, name: string) => void;
  resetPreferences: () => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: "dark",
      durations: { Focus: 25, "Short Break": 5, "Long Break": 15 },
      notificationsEnabled: true,
      timerSoundUri: null,
      timerSoundName: "Deep Bell",
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setDuration: (name, value) => set((state) => ({
        durations: { ...state.durations, [name]: value },
      })),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      setTimerSound: (timerSoundUri, timerSoundName) => set({ timerSoundUri, timerSoundName }),
      resetPreferences: () => set({
        theme: "dark",
        durations: { Focus: 25, "Short Break": 5, "Long Break": 15 },
        notificationsEnabled: true,
        timerSoundUri: null,
        timerSoundName: "Deep Bell",
      }),
    }),
    {
      name: "wenut-app-preferences",
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persisted, current) => {
        const stored = persisted as Partial<AppState>;
        const storedDurations = stored.durations as unknown as Record<string, number> | undefined;
        return {
          ...current,
          ...stored,
          durations: {
            Focus: storedDurations?.Focus ?? storedDurations?.Work ?? current.durations.Focus,
            "Short Break": storedDurations?.["Short Break"] ?? current.durations["Short Break"],
            "Long Break": storedDurations?.["Long Break"] ?? current.durations["Long Break"],
          },
        };
      },
    },
  ),
);

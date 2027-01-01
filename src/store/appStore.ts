import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { ThemeName } from "../theme/theme";

type DurationName = "Work" | "Short Break" | "Long Break";

type AppState = {
  theme: ThemeName;
  durations: Record<DurationName, number>;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
  setDuration: (name: DurationName, value: number) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: "dark",
      durations: { Work: 25, "Short Break": 5, "Long Break": 15 },
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === "dark" ? "light" : "dark" })),
      setDuration: (name, value) => set((state) => ({
        durations: { ...state.durations, [name]: value },
      })),
    }),
    {
      name: "wenut-app-preferences",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

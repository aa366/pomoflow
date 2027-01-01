import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type ThemeName = "dark" | "light";

export const palette = {
  dark: {
    surface: "#0F172A",
    container: "#1E293B",
    elevated: "#283044",
    text: "#F8FAFC",
    muted: "#94A3B8",
    outline: "#334155",
  },
  light: {
    surface: "#F8FAFC",
    container: "#FFFFFF",
    elevated: "#F1F5F9",
    text: "#0F172A",
    muted: "#475569",
    outline: "#CBD5E1",
  },
};

export const accents = {
  amber: "#F59E0B",
  amberSoft: "#472A00",
  teal: "#14B8A6",
  tealSoft: "#003731",
  study: "#6366F1",
  studySoft: "#1E1B4B",
  coding: "#38BDF8",
  codingSoft: "#0C4A6E",
  reading: "#FB7185",
  readingSoft: "#4C0519",
};

type ThemeContextValue = {
  name: ThemeName;
  colors: (typeof palette)[ThemeName];
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<ThemeName>("dark");
  const value = useMemo(
    () => ({
      name,
      colors: palette[name],
      toggleTheme: () => setName((current) => (current === "dark" ? "light" : "dark")),
    }),
    [name],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useAppTheme must be used inside ThemeProvider");
  return value;
}

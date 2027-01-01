/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        canvas: "#0F172A",
        surface: "#1E293B",
        elevated: "#283044",
        ink: "#F8FAFC",
        muted: "#94A3B8",
        line: "#334155",
        amber: "#F59E0B",
        amberSoft: "#472A00",
        teal: "#14B8A6",
        study: "#6366F1",
        coding: "#38BDF8",
        reading: "#FB7185",
      },
    },
  },
  plugins: [],
};

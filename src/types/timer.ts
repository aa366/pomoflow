export type TimerSession = {
  id: string;
  name: string;
  minutes: number;
  isBreak: boolean;
};

export type SessionCategory = {
  name: "Work" | "Study" | "Reading" | "Coding";
  color: string;
};

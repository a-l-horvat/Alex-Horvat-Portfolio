// app/scene/useDayNight.ts
import { create } from "zustand";

type DayNightState = {
  /** 0..1 across a day (looping). 0 = midnight, ~0.25 = sunrise, 0.5 = noon, 0.75 = sunset */
  t: number;
  speed: number; // cycles per real-time second (0.02 ≈ 50s per day)
  setT: (t: number) => void;
  setSpeed: (s: number) => void;
};

export const useDayNight = create<DayNightState>((set) => ({
  t: 0.3,
  speed: 0.02,
  setT: (t) => set({ t }),
  setSpeed: (speed) => set({ speed }),
}));

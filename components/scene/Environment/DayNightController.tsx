// app/scene/DayNightController.tsx
"use client";
import { useFrame } from "@react-three/fiber";
import { useDayNight } from "./useDayNight";

export function DayNightController({ speed }: { speed?: number }) {
  const setT = useDayNight((s) => s.setT);
  const setSpeed = useDayNight((s) => s.setSpeed);
  if (speed !== undefined) setSpeed(speed);

  useFrame((_, dt) => {
    // advance time smoothly and loop
    useDayNight.setState((s) => ({ t: (s.t + (s.speed ?? 0.02) * dt) % 1 }));
  });
  return null;
}

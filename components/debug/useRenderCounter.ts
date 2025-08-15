// components/debug/useRenderCounter.ts
"use client";
import { useRef } from "react";
export function useRenderCounter(name: string) {
  const n = useRef(0);
  console.log(`[render] ${name} #${++n.current}`);
}
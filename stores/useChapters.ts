import { create } from "zustand";
import type { Chapter } from "@/data/chapters";

type ChapterState = {
  openId: string | null;
  chapters: Chapter[];
  setChapters: (c: Chapter[]) => void;
  open: (id: string) => void;
  close: () => void;
};

export const useChapters = create<ChapterState>((set) => ({
  openId: null,
  chapters: [],
  setChapters: (c) => set({ chapters: c }),
  open: (id) => set({ openId: id }),
  close: () => set({ openId: null }),
}));

// ✅ stable function selectors (no object wrapper)
export const useChapterOpen = () => useChapters((s) => s.open);
export const useChapterClose = () => useChapters((s) => s.close);
export const useOpenId = () => useChapters((s) => s.openId);
export const useChaptersList = () => useChapters((s) => s.chapters);

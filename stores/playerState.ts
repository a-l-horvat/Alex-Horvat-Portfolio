import { create } from "zustand";

type PlayerState = {
  speed: number;
  sprintSpeed: number;
  stamina: number;        // 0..1
  isSprinting: boolean;
  isGrounded: boolean;
  canInteract: boolean;
  focusedChapter?: string;
  set: (p: Partial<PlayerState>) => void;
};

export const usePlayerState = create<PlayerState>((set) => ({
  speed: 3.2,
  sprintSpeed: 5.2,
  stamina: 1,
  isSprinting: false,
  isGrounded: true,
  canInteract: false,
  set: (p) => set(p),
}));

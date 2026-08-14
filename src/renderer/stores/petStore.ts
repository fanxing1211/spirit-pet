import { create } from 'zustand';
import { AnimationState } from '../types/pet';

interface PetState {
  animationState: AnimationState;
  skin: string;

  setAnimationState: (state: AnimationState) => void;
  setSkin: (skinId: string) => void;
}

export const usePetStore = create<PetState>((set) => ({
  animationState: 'idle',
  skin: 'default',

  setAnimationState: (animationState: AnimationState) => {
    set({ animationState });
  },

  setSkin: (skinId: string) => {
    set({ skin: skinId });
  },
}));

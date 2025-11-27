import { create } from 'zustand';

interface SystemStore {
  isBooted: boolean;
  setIsBooted: (booted: boolean) => void;
}

export const useSystemStore = create<SystemStore>((set) => ({
  isBooted: false,
  setIsBooted: (booted) => set({ isBooted: booted }),
}));

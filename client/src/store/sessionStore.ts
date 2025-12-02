import { create } from 'zustand';

interface SessionStore {
  sessionId: string;
  setSessionId: (sessionId: string) => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  sessionId: '',
  setSessionId: (sessionId) => set({ sessionId }),
}));

import { create } from "zustand";

interface ChatStore {
  prompt: string;
  setPrompt: (prompt: string) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  prompt: "",
  setPrompt: (prompt: string) => set({ prompt }),
}));

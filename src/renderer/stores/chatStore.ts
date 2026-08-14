import { create } from 'zustand';
import { Message } from '../types/chat';

interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  isPanelOpen: boolean;
  /** 启动时从数据库加载的历史消息数量，MiniChat 不会为这部分生成气泡 */
  historyLoadedCount: number;

  loadMessages: (msgs: Message[]) => void;
  addMessage: (msg: Message) => void;
  updateLastAssistant: (content: string) => void;
  setStreaming: (value: boolean) => void;
  setPanelOpen: (value: boolean) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isStreaming: false,
  isPanelOpen: false,
  historyLoadedCount: 0,

  loadMessages: (msgs: Message[]) => set({ messages: msgs, historyLoadedCount: msgs.length }),

  addMessage: (msg: Message) =>
    set((s) => ({ messages: [...s.messages, msg] })),

  updateLastAssistant: (content: string) =>
    set((s) => {
      const msgs = [...s.messages];
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === 'assistant') {
          msgs[i] = { ...msgs[i], content };
          break;
        }
      }
      return { messages: msgs };
    }),

  setStreaming: (value: boolean) => set({ isStreaming: value }),

  setPanelOpen: (value: boolean) => set({ isPanelOpen: value }),

  clearMessages: () => set({ messages: [], historyLoadedCount: 0 }),
}));

export type Theme = 'light' | 'dark';

export interface ElectronAPI {
  moveWindow: (x: number, y: number) => void;
  expandPanel: () => Promise<void>;
  collapseCompact: () => Promise<void>;
  setAlwaysOnTop: (value: boolean) => Promise<boolean>;
  storeGet: (key: string) => Promise<unknown>;
  storeSet: (key: string, value: unknown) => Promise<boolean>;
  storeDelete: (key: string) => Promise<boolean>;
  dbSaveMessage: (msg: { id: string; role: string; content: string; timestamp: number }) => Promise<void>;
  dbLoadHistory: () => Promise<{ id: string; role: string; content: string; timestamp: number }[]>;
  dbDeleteMessage: (id: string) => Promise<void>;
  dbClearSession: () => Promise<void>;
  astrbotChat: (text: string) => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

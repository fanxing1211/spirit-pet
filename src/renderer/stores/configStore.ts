import { create } from 'zustand';
import { Theme } from '../types/config';
import { storageService } from '../services/storageService';

interface ConfigState {
  alwaysOnTop: boolean;
  autoStart: boolean;
  theme: Theme;
  loaded: boolean;

  setAlwaysOnTop: (value: boolean) => Promise<void>;
  setAutoStart: (value: boolean) => Promise<void>;
  setTheme: (theme: Theme) => Promise<void>;
  loadConfig: () => Promise<void>;
  saveConfig: () => Promise<void>;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
  alwaysOnTop: true,
  autoStart: false,
  theme: 'light',
  loaded: false,

  setAlwaysOnTop: async (value: boolean) => {
    set({ alwaysOnTop: value });
    await storageService.set('settings.alwaysOnTop', value);
    if (window.electronAPI) {
      await window.electronAPI.setAlwaysOnTop(value);
    }
  },

  setAutoStart: async (value: boolean) => {
    set({ autoStart: value });
    await storageService.set('settings.autoStart', value);
  },

  setTheme: async (theme: Theme) => {
    set({ theme });
    await storageService.set('settings.theme', theme);
  },

  loadConfig: async () => {
    try {
      const alwaysOnTop = await storageService.get<boolean>('settings.alwaysOnTop', true);
      const autoStart = await storageService.get<boolean>('settings.autoStart', false);
      const theme = await storageService.get<Theme>('settings.theme', 'light');

      set({
        alwaysOnTop,
        autoStart,
        theme,
        loaded: true,
      });

      // 同步置顶状态到主进程
      if (window.electronAPI) {
        await window.electronAPI.setAlwaysOnTop(alwaysOnTop);
      }
    } catch (error) {
      console.error('[ConfigStore] 加载配置失败:', error);
      set({ loaded: true });
    }
  },

  saveConfig: async () => {
    const { alwaysOnTop, autoStart, theme } = get();
    await storageService.set('settings.alwaysOnTop', alwaysOnTop);
    await storageService.set('settings.autoStart', autoStart);
    await storageService.set('settings.theme', theme);
  },
}));

import { app, BrowserWindow, ipcMain, globalShortcut } from 'electron';
import { WindowManager } from './window-manager';
import { registerIpcHandlers } from './ipc-handlers';
import Store from 'electron-store';

// 初始化 electron-store（全局单例）
(global as any).__store = new Store({
  defaults: {
    'pet.position': { x: 0, y: 0 },
    'pet.skin': 'default',
    'settings.alwaysOnTop': true,
    'settings.autoStart': false,
    'settings.theme': 'light',
  },
});

let windowManager: WindowManager;

app.whenReady().then(() => {
  windowManager = new WindowManager();
  registerIpcHandlers(windowManager);
  // 创建宠物窗口
  windowManager.createPetWindow();

  // macOS: 点击 dock 图标时重新创建窗口
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      windowManager.createPetWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  globalShortcut.unregisterAll();
});

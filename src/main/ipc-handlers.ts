import { ipcMain, BrowserWindow } from 'electron';
import { WindowManager } from './window-manager';
import * as database from './database';
import { chatWithAstrBot } from './astrbot';

export function registerIpcHandlers(wm: WindowManager): void {
  // 窗口移动
  ipcMain.on('window-move', (_event, { x, y }: { x: number; y: number }) => {
    const win = BrowserWindow.fromWebContents(_event.sender);
    if (!win) return;
    const [w, h] = win.getSize();
    win.setBounds({ x: Math.round(x), y: Math.round(y), width: w, height: h });
  });

  // 面板展开/收缩
  ipcMain.handle('window-expand-panel', () => wm.expandToPanel());
  ipcMain.handle('window-collapse-compact', () => wm.collapseToCompact());

  // 置顶
  ipcMain.handle('window-set-always-on-top', (_e, v: boolean) => {
    wm.setAlwaysOnTop(v);
    return true;
  });

  // 存储
  ipcMain.handle('store-get', (_e, key: string) => (global as any).__store?.get(key));
  ipcMain.handle('store-set', (_e, key: string, value: unknown) => {
    (global as any).__store?.set(key, value);
    return true;
  });
  ipcMain.handle('store-delete', (_e, key: string) => {
    (global as any).__store?.delete(key);
    return true;
  });

  // 历史记录存储
  ipcMain.handle('db-save-message', (_e, msg: any) => database.saveMessage(msg));
  ipcMain.handle('db-load-history', () => database.loadHistory());
  ipcMain.handle('db-delete-message', (_e, id: string) => database.deleteMessage(id));
  ipcMain.handle('db-clear-session', () => database.clearSession());

  // AstrBot 聊天转发（仅聊天，非流式）
  ipcMain.handle('astrbot-chat', (_e, text: string) => chatWithAstrBot(text));
}

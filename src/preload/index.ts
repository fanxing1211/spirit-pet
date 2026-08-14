import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  moveWindow: (x: number, y: number) => ipcRenderer.send('window-move', { x, y }),
  expandPanel: () => ipcRenderer.invoke('window-expand-panel'),
  collapseCompact: () => ipcRenderer.invoke('window-collapse-compact'),
  setAlwaysOnTop: (v: boolean) => ipcRenderer.invoke('window-set-always-on-top', v),
  storeGet: (key: string) => ipcRenderer.invoke('store-get', key),
  storeSet: (key: string, value: unknown) => ipcRenderer.invoke('store-set', key, value),
  storeDelete: (key: string) => ipcRenderer.invoke('store-delete', key),
  dbSaveMessage: (msg: any) => ipcRenderer.invoke('db-save-message', msg),
  dbLoadHistory: () => ipcRenderer.invoke('db-load-history'),
  dbDeleteMessage: (id: string) => ipcRenderer.invoke('db-delete-message', id),
  dbClearSession: () => ipcRenderer.invoke('db-clear-session'),
  astrbotChat: (text: string) => ipcRenderer.invoke('astrbot-chat', text),
});

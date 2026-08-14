/**
 * 数据库服务 - 通过 Electron IPC 调用主进程的 MySQL 存储
 * 仅用于「历史记录」的持久化：存用户消息 + AstrBot 回复，启动时恢复展示。
 */

export class DbService {
  async saveMessage(msg: { id: string; role: string; content: string; timestamp: number }): Promise<void> {
    try {
      await window.electronAPI?.dbSaveMessage(msg);
    } catch (e) {
      console.error('[DbService] saveMessage:', e);
    }
  }

  async loadHistory(): Promise<{ id: string; role: string; content: string; timestamp: number }[]> {
    try {
      return await window.electronAPI?.dbLoadHistory() || [];
    } catch (e) {
      console.error('[DbService] loadHistory:', e);
      return [];
    }
  }

  async deleteMessage(id: string): Promise<void> {
    try {
      await window.electronAPI?.dbDeleteMessage(id);
    } catch (e) {
      console.error('[DbService] deleteMessage:', e);
    }
  }

  async clearSession(): Promise<void> {
    try {
      await window.electronAPI?.dbClearSession();
    } catch (e) {
      console.error('[DbService] clearSession:', e);
    }
  }
}

export const dbService = new DbService();

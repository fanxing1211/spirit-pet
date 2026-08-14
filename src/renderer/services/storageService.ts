/**
 * 本地存储封装服务
 * 通过 IPC 调用主进程的 electron-store
 * 处理读写异常，提供类型安全的存储接口
 */
export class StorageService {
  /**
   * 获取存储值
   */
  async get<T>(key: string, defaultValue: T): Promise<T> {
    try {
      if (!window.electronAPI) {
        return defaultValue;
      }
      const value = await window.electronAPI.storeGet(key);
      return value !== undefined && value !== null ? (value as T) : defaultValue;
    } catch (error) {
      console.error(`[StorageService] 读取 ${key} 失败:`, error);
      return defaultValue;
    }
  }

  /**
   * 设置存储值
   */
  async set<T>(key: string, value: T): Promise<void> {
    try {
      if (!window.electronAPI) {
        return;
      }
      await window.electronAPI.storeSet(key, value);
    } catch (error) {
      console.error(`[StorageService] 写入 ${key} 失败:`, error);
    }
  }

  /**
   * 删除存储值
   */
  async delete(key: string): Promise<void> {
    try {
      if (!window.electronAPI) {
        return;
      }
      await window.electronAPI.storeDelete(key);
    } catch (error) {
      console.error(`[StorageService] 删除 ${key} 失败:`, error);
    }
  }
}

export const storageService = new StorageService();

/**
 * ============================================================================
 * ⚠️ 重要注意事项（后续开发/AI 请务必阅读并遵守）：
 *
 * 1. 与 AstrBot 的交互【只允许「聊天」】，即只调用 POST /api/v1/chat。
 *    严禁调用任何其他 AstrBot 接口（如会话删除、配置修改、人格管理、插件等）。
 *
 * 2. 桌宠执行任务的方式：只是把用户命令作为普通聊天消息发给 AstrBot，
 *    由 AstrBot 内部自行处理并回复。前端不直接调用任何任务/工具接口。
 *
 * 3. 【清理聊天记录】只清空本地 MySQL 历史记录，【禁止】清除 AstrBot 侧
 *    的会话（session）或记忆。AstrBot 的长期记忆必须保持不变。
 *
 * 4. 调用 API 时【不要使用流式输出】，只使用一次性返回完整回复的非流式方式。
 *
 * 5. 会话 ID 固定为 SESSION_ID（在主进程 astrbot.ts 中定义）。
 *
 * 6. 实际请求由【主进程】通过 IPC 转发（避免渲染进程的 CORS 限制），
 *    本服务只调用 window.electronAPI.astrbotChat。
 * ============================================================================
 *
 * AstrBot 服务（renderer 侧）——只负责调用主进程的聊天转发接口。
 */

export class AstrBotService {
  /**
   * 发送聊天消息（非流式）
   * 通过主进程转发到 AstrBot，一次性返回完整回复文本
   */
  async sendMessage(text: string): Promise<string> {
    try {
      if (!window.electronAPI?.astrbotChat) {
        throw new Error('astrbotChat 接口不可用');
      }
      const reply = await window.electronAPI.astrbotChat(text);
      return reply ?? '';
    } catch (error: unknown) {
      console.error('[AstrBotService] 请求失败:', error);

      let errorMessage = '抱歉，我好像联系不上 AstrBot 了，请稍后再试 (´；ω；`)';
      if (error instanceof Error) {
        const msg = error.message || '';
        if (msg.includes('403')) {
          errorMessage = 'API Key 权限不足，请检查 AstrBot 里是否勾选了 chat 权限 (´･_･`)';
        } else if (msg.includes('401')) {
          errorMessage = 'API Key 好像不对，请检查配置哦 (´･_･`)';
        } else if (msg.includes('ECONNREFUSED') || msg.includes('ECONNRESET') || msg.includes('ENOTFOUND')) {
          errorMessage = '连不上本地 AstrBot，请确认它正在运行 (端口 6185) (｡•́︿•̀｡)';
        }
      }
      throw new Error(errorMessage);
    }
  }
}

export const astrBotService = new AstrBotService();

/**
 * 主进程 AstrBot 转发模块
 *
 * ⚠️ 重要注意事项（后续开发/AI 请务必阅读并遵守）：
 * 1. 与 AstrBot 的交互【只允许「聊天」】，即只调用 POST /api/v1/chat。
 *    严禁调用任何其他 AstrBot 接口（会话删除、配置、人格、插件等）。
 * 2. 桌宠执行任务 = 把命令作为普通聊天消息发给 AstrBot，由其内部处理回复。
 * 3. 【清理聊天记录】只清本地 MySQL，禁止清 AstrBot 会话/记忆。
 * 4. 不使用流式输出，这里负责解析 AstrBot 的 SSE 并返回完整回复。
 * 5. 会话 ID 固定为 SESSION_ID。
 *
 * 为什么在主进程转发：Electron 渲染进程直接 fetch localhost 会被 CORS 拦截，
 * 主进程（Node 环境）发起 HTTP 请求无此限制。
 */
import { request } from 'http';

// 注意：必须用 127.0.0.1（IPv4）。Node 会把 'localhost' 优先解析为 IPv6 ::1，
// 而 AstrBot 默认只监听 IPv4 的 127.0.0.1，导致 ECONNREFUSED ::1:6185。
const ASTRBOT_HOST = '127.0.0.1';
const ASTRBOT_PORT = 6185;
const ASTRBOT_API_KEY = 'abk_X67nLEQZOehwyX-unFEGYVPIixYZQDk_rJx0MhuHayA';
const SESSION_ID = 'spirit-pet-default-session';
const USER_ID = 'spirit-pet-default-user';

/**
 * 发送聊天消息（非流式），返回 AstrBot 的完整回复文本
 */
export function chatWithAstrBot(text: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      username: 'spirit-pet-user',
      session_id: SESSION_ID,
      user_id: USER_ID,
      message: text,
      stream: false,
    });

    const req = request(
      {
        host: ASTRBOT_HOST,
        port: ASTRBOT_PORT,
        path: '/api/v1/chat',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': ASTRBOT_API_KEY,
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk: string) => {
          raw += chunk;
        });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(`HTTP ${res.statusCode}`));
            return;
          }
          resolve(parseChatResponse(raw));
        });
      }
    );

    req.on('error', (err) => {
      reject(err);
    });

    req.write(payload);
    req.end();
  });
}

/**
 * 解析 AstrBot 的 SSE 响应，提取完整回复文本。
 * AstrBot 对 /api/v1/chat 始终返回 SSE 事件流，即使传 stream:false。
 * 完整回复在 type:"complete" 事件的 data 字段；也可累积 type:"plain" 的 data。
 */
function parseChatResponse(raw: string): string {
  let completeText = '';
  let plainAccum = '';

  // 按空行切分 SSE 事件
  const events = raw.split(/\r?\n\r?\n/);
  for (const event of events) {
    for (const line of event.split(/\r?\n/)) {
      if (!line.startsWith('data:')) continue;
      const data = line.slice(5).trim();
      if (!data || data === '[DONE]') continue;

      try {
        const obj = JSON.parse(data);
        if (obj.type === 'complete' && typeof obj.data === 'string') {
          completeText = obj.data;
        } else if (obj.type === 'plain' && typeof obj.data === 'string') {
          plainAccum += obj.data;
        }
      } catch {
        // 忽略无法解析的行
      }
    }
  }

  // 优先使用 complete 事件的完整文本，否则用 plain 累积结果
  return completeText || plainAccum;
}

/**
 * 主进程 MySQL 存储服务
 * 只作为「历史记录」的持久化存储：
 *   每次对话存入用户消息 + AstrBot 回复，启动时读取用于展示历史记录。
 * 大模型调用、人格与长期记忆均由本地 AstrBot 负责，这里不参与上下文拼接。
 */
import mysql from 'mysql2/promise';

const DB_CONFIG = {
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: '123456',
};

const DATABASE_NAME = 'spirit_pet';
const FIXED_SESSION_ID = 'spirit-pet-default-session';

let pool: mysql.Pool | null = null;

async function getPool(): Promise<mysql.Pool> {
  if (pool) return pool;

  // 先创建数据库（如果不存在）
  try {
    const initConn = await mysql.createConnection(DB_CONFIG);
    await initConn.execute(`CREATE DATABASE IF NOT EXISTS \`${DATABASE_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await initConn.end();
  } catch (e) {
    console.error('[Database] 创建数据库失败:', e);
  }

  pool = mysql.createPool({ ...DB_CONFIG, database: DATABASE_NAME });
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id VARCHAR(36) PRIMARY KEY,
      session_id VARCHAR(36) NOT NULL,
      role VARCHAR(20) NOT NULL,
      content TEXT NOT NULL,
      msg_timestamp BIGINT NOT NULL,
      INDEX idx_session (session_id),
      INDEX idx_timestamp (msg_timestamp)
    )
  `);
  console.log('[Database] MySQL 连接成功');
  return pool;
}

export async function saveMessage(msg: { id: string; role: string; content: string; timestamp: number }): Promise<void> {
  try {
    const p = await getPool();
    await p.execute(
      'INSERT INTO chat_messages (id, session_id, role, content, msg_timestamp) VALUES (?, ?, ?, ?, ?)',
      [msg.id, FIXED_SESSION_ID, msg.role, msg.content, msg.timestamp]
    );
  } catch (e) {
    console.error('[Database] saveMessage 失败:', e);
  }
}

export async function loadHistory(): Promise<{ id: string; role: string; content: string; timestamp: number }[]> {
  try {
    const p = await getPool();
    const [rows] = await p.execute(
      'SELECT id, role, content, msg_timestamp FROM chat_messages WHERE session_id = ? AND role != ? ORDER BY msg_timestamp ASC',
      [FIXED_SESSION_ID, 'system']
    );
    return (rows as any[]).map((r: any) => ({
      id: r.id,
      role: r.role,
      content: r.content,
      timestamp: r.msg_timestamp,
    }));
  } catch (e) {
    console.error('[Database] loadHistory 失败:', e);
    return [];
  }
}

export async function deleteMessage(id: string): Promise<void> {
  try {
    const p = await getPool();
    await p.execute('DELETE FROM chat_messages WHERE id = ?', [id]);
  } catch (e) {
    console.error('[Database] deleteMessage 失败:', e);
  }
}

export async function clearSession(): Promise<void> {
  try {
    const p = await getPool();
    await p.execute('DELETE FROM chat_messages WHERE session_id = ?', [FIXED_SESSION_ID]);
  } catch (e) {
    console.error('[Database] clearSession 失败:', e);
  }
}

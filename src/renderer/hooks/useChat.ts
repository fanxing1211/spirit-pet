import { useCallback, useRef } from 'react';
import { useChatStore } from '../stores/chatStore';
import { usePetStore } from '../stores/petStore';
import { astrBotService } from '../services/astrBotService';
import { dbService } from '../services/dbService';
import { Message } from '../types/chat';

/**
 * 对话逻辑 Hook
 * 封装发送消息、接收回复、错误处理等完整对话流程
 *
 * 说明：大模型调用、人格(Persona)与长期记忆均由本地 AstrBot 负责，
 * 前端只做纯转发聊天。固定 session_id 让 AstrBot 在同一会话内维护上下文。
 * 采用【非流式】方式，一次性获取完整回复。
 */
export function useChat() {
  const { addMessage, updateLastAssistant, setStreaming, isStreaming } = useChatStore();
  const { setAnimationState } = usePetStore();
  const streamingRef = useRef(false);

  /**
   * 过滤用户输入中的控制字符
   */
  const sanitizeInput = useCallback((input: string): string => {
    // 过滤控制字符（\x00-\x1f），保留换行符（\n = 0x0a）
    let sanitized = input.replace(/[\x00-\x09\x0b\x0c\x0e-\x1f]/g, '');
    // trim 并截断到 2000 字符
    sanitized = sanitized.trim().slice(0, 2000);
    return sanitized;
  }, []);

  /**
   * 发送消息
   */
  const sendMessage = useCallback(async (text: string) => {
    // 防止重复请求
    if (streamingRef.current) {
      return;
    }

    const sanitized = sanitizeInput(text);
    if (!sanitized) {
      return;
    }

    streamingRef.current = true;
    setStreaming(true);
    setAnimationState('talking');

    // 添加用户消息到 UI 并持久化
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: sanitized,
      timestamp: Date.now(),
    };
    addMessage(userMessage);
    dbService.saveMessage(userMessage).catch(() => {});

    // 创建空的 assistant 消息占位
    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    addMessage(assistantMessage);

    try {
      // 非流式获取 AstrBot 完整回复
      let fullContent = await astrBotService.sendMessage(sanitized);

      if (!fullContent) {
        // 空回复处理
        fullContent = '嗯...我好像不知道说什么了 (´･ω･`)';
      }
      updateLastAssistant(fullContent);

      // 将完整回复持久化到历史记录
      dbService.saveMessage({
        id: assistantMessage.id,
        role: 'assistant',
        content: fullContent,
        timestamp: Date.now(),
      }).catch(() => {});
    } catch (error: unknown) {
      console.error('[useChat] 发送消息失败:', error);
      const errorMsg = error instanceof Error
        ? error.message
        : '抱歉，我好像断线了，请稍后再试 (´；ω；`)';
      updateLastAssistant(errorMsg);

      // 错误信息也存入历史记录
      dbService.saveMessage({
        id: assistantMessage.id,
        role: 'assistant',
        content: errorMsg,
        timestamp: Date.now(),
      }).catch(() => {});
    } finally {
      streamingRef.current = false;
      setStreaming(false);
      setAnimationState('idle');
    }
  }, [addMessage, updateLastAssistant, setStreaming, setAnimationState, sanitizeInput]);

  return {
    sendMessage,
    isStreaming,
  };
}

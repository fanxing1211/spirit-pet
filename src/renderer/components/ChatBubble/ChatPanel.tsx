import React, { useCallback, useRef, useState } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { useChat } from '../../hooks/useChat';
import { MessageList } from './MessageList';
import { dbService } from '../../services/dbService';
import styles from './ChatBubble.module.css';

export const ChatPanel: React.FC = () => {
  const { messages, isStreaming, setPanelOpen, clearMessages } = useChatStore();
  const { sendMessage } = useChat();
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = input.trim().length > 0 && !isStreaming;

  const handleClose = useCallback(() => {
    setPanelOpen(false);
    window.electronAPI?.collapseCompact();
  }, [setPanelOpen]);

  // 清空聊天记录：只清空本地 UI 和 MySQL 历史，【不清空 AstrBot 会话/记忆】
  const handleClear = useCallback(() => {
    clearMessages();
    dbService.clearSession();
  }, [clearMessages]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || !canSend) return;
    sendMessage(text);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  }, [input, canSend, sendMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 80) + 'px';
  }, []);

  return (
    <div className={styles.panel}>
      {/* 标题栏：drag */}
      <div className={styles.titleBar}>
        <div className={styles.titleLeft}>
          <span className={styles.titleIcon}>🐾</span>
          <span className={styles.titleText}>灵伴</span>
        </div>
        <div className={styles.titleRight}>
          <button className={styles.titleBtn} onMouseDown={e => e.stopPropagation()} onClick={handleClear} title="清空对话" type="button">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 4h10M5 4V2.5a.5.5 0 01.5-.5h3a.5.5 0 01.5.5V4M11 4v7.5a.5.5 0 01-.5.5h-7a.5.5 0 01-.5-.5V4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button className={styles.titleBtn} onMouseDown={e => e.stopPropagation()} onClick={handleClose} title="关闭面板" type="button">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* 消息区 */}
      <div className={styles.bodyArea}>
        <MessageList messages={messages} isStreaming={isStreaming} />
      </div>

      <div className={styles.divider} />

      {/* 输入区 */}
      <div className={styles.inputWrapper}>
        <div className={styles.inputArea}>
          <div className={styles.inputRow}>
            <textarea
              ref={inputRef}
              className={styles.inputField}
              value={input}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="说点什么吧..."
              rows={1}
              disabled={isStreaming}
              maxLength={2000}
            />
            <button
              className={`${styles.sendButton} ${!canSend ? styles.sendButtonDisabled : ''}`}
              onMouseDown={e => e.stopPropagation()}
              onClick={handleSend}
              disabled={!canSend}
              type="button"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M2 8L14 2L10 14L8 10L2 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

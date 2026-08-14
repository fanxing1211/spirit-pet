import React from 'react';
import { Message } from '../../types/chat';
import { StreamingText } from './StreamingText';
import styles from './ChatBubble.module.css';

interface MessageItemProps {
  message: Message;
  isStreaming: boolean;
  isLastAssistant: boolean;
}

/**
 * 单条消息组件
 * 区分用户消息（右对齐）和 AI 消息（左对齐）
 */
export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  isStreaming,
  isLastAssistant,
}) => {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  if (message.role === 'system') {
    return null;
  }

  const showStreaming = isAssistant && isLastAssistant && isStreaming;

  return (
    <div
      className={`${styles.messageItem} ${
        isUser ? styles.messageItemUser : styles.messageItemAssistant
      }`}
    >
      {!isUser && (
        <div className={styles.avatar}>
          <div className={styles.avatarIcon}>🐾</div>
        </div>
      )}
      <div
        className={`${styles.messageBubble} ${
          isUser ? styles.userBubble : styles.aiBubble
        }`}
      >
        {showStreaming ? (
          <StreamingText content={message.content} isStreaming={isStreaming} />
        ) : (
          <span className={styles.messageText}>{message.content}</span>
        )}
      </div>
      {isUser && (
        <div className={styles.avatar}>
          <div className={styles.avatarIcon}>👤</div>
        </div>
      )}
    </div>
  );
};

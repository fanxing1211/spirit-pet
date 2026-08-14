import React, { useEffect, useRef } from 'react';
import { Message } from '../../types/chat';
import { MessageItem } from './MessageItem';
import styles from './ChatBubble.module.css';

interface MessageListProps {
  messages: Message[];
  isStreaming: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, isStreaming }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>🐾</div>
        <div className={styles.emptyText}>
          嘿！我是灵伴<br />有什么想聊的吗？(◕‿◕)
        </div>
      </div>
    );
  }

  return (
    <>
      {messages
        .filter((msg) => msg.role !== 'system')
        .map((msg, index, arr) => {
          const isLastAssistant = msg.role === 'assistant' && index === arr.length - 1;
          return (
            <MessageItem
              key={msg.id}
              message={msg}
              isStreaming={isStreaming}
              isLastAssistant={isLastAssistant}
            />
          );
        })}
      <div ref={bottomRef} />
    </>
  );
};

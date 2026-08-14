import React from 'react';
import { useStreaming } from '../../hooks/useStreaming';
import styles from './ChatBubble.module.css';

interface StreamingTextProps {
  content: string;
  isStreaming: boolean;
}

/**
 * 流式文字组件
 * 逐字显示内容，末尾带闪烁光标
 */
export const StreamingText: React.FC<StreamingTextProps> = ({ content, isStreaming }) => {
  const { displayText, showCursor } = useStreaming(content, isStreaming);

  return (
    <span className={styles.streamingText}>
      {displayText}
      {showCursor && <span className={styles.cursor} />}
    </span>
  );
};

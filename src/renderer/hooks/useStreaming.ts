import { useState, useEffect, useRef } from 'react';

/**
 * 流式文字渲染 Hook
 * 实现打字机效果：逐字显示文字，末尾带闪烁光标
 */
export function useStreaming(content: string, isStreaming: boolean) {
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(false);
  const cursorIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 管理光标闪烁
  useEffect(() => {
    if (isStreaming) {
      setShowCursor(true);
      cursorIntervalRef.current = setInterval(() => {
        setShowCursor((prev) => !prev);
      }, 500);
    } else {
      setShowCursor(false);
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
        cursorIntervalRef.current = null;
      }
    }

    return () => {
      if (cursorIntervalRef.current) {
        clearInterval(cursorIntervalRef.current);
      }
    };
  }, [isStreaming]);

  // 流式完成时显示完整内容
  useEffect(() => {
    if (!isStreaming) {
      setDisplayText(content);
    }
  }, [content, isStreaming]);

  // 如果不在流式状态，直接显示内容
  const finalText = isStreaming ? content : displayText || content;

  return {
    displayText: finalText,
    showCursor: isStreaming && showCursor,
  };
}

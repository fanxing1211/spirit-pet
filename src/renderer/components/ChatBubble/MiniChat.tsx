import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { useChat } from '../../hooks/useChat';
import { Message } from '../../types/chat';
import styles from './ChatBubble.module.css';

/* ================================================================
   DragHandle - 窗口拖拽手柄（右下角小方块）
   ================================================================ */
const DragHandle: React.FC = () => (
  <div className={styles.dragHandle} title="拖拽移动窗口">
    <svg width="12" height="12" viewBox="0 0 12 12" fill="#FF8C42" opacity="0.5">
      <rect x="0" y="0" width="4" height="4" rx="1" />
      <rect x="8" y="0" width="4" height="4" rx="1" />
      <rect x="0" y="8" width="4" height="4" rx="1" />
      <rect x="8" y="8" width="4" height="4" rx="1" />
    </svg>
  </div>
);

/* ================================================================
   FloatBubble - 可拖拽、可关闭的对话气泡
   ================================================================ */
interface FloatBubbleProps {
  message: Message;
  isStreaming: boolean;
  onClose: (id: string) => void;
}

const FloatBubble: React.FC<FloatBubbleProps> = ({ message, isStreaming, onClose }) => {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const dragRef = useRef({ active: false, sx: 0, sy: 0, px: 0, py: 0 });

  const handleClose = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setVisible(false);
    setTimeout(() => onClose(message.id), 200);
  }, [message.id, onClose]);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const d = dragRef.current;
    d.active = true;
    d.sx = e.clientX;
    d.sy = e.clientY;
    d.px = pos.x;
    d.py = pos.y;

    const onMove = (me: MouseEvent) => {
      if (!d.active) return;
      setPos({ x: d.px + me.clientX - d.sx, y: d.py + me.clientY - d.sy });
    };
    const onUp = () => {
      d.active = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [pos.x, pos.y]);

  if (!visible || !message.content) return null;

  return (
    <div
      className={`${styles.floatBubble} ${visible ? styles.bubbleEnter : styles.bubbleExit}`}
      style={{ left: pos.x, top: pos.y }}
      onMouseDown={handleDragStart}
    >
      <div className={styles.bubbleDragBar}>
        <span className={styles.bubbleLabel}>灵伴说：</span>
        <button className={styles.bubbleClose} onMouseDown={e => e.stopPropagation()} onClick={handleClose}>×</button>
      </div>
      <div className={styles.bubbleContent}>
        {isStreaming ? <span>{message.content}<span className={styles.cursor} /></span> : message.content}
      </div>
    </div>
  );
};

/* ================================================================
   MiniChat - 紧凑模式：多个浮动气泡 + 输入栏
   ================================================================ */
export const MiniChat: React.FC = () => {
  const { messages, isStreaming, historyLoadedCount } = useChatStore();
  const { sendMessage } = useChat();
  const [input, setInput] = useState('');
  const [closedIds, setClosedIds] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);
  const canSend = input.trim().length > 0 && !isStreaming;

  // 从面板回来时：只保留最新一条 assistant 气泡，其余标记关闭
  useEffect(() => {
    const assistants = messages.filter(m => m.role === 'assistant');
    if (assistants.length <= 1) return;
    // 标记除最后一条外的所有 assistant 消息为关闭
    const toClose = assistants.slice(0, -1).map(m => m.id);
    setClosedIds(prev => {
      const next = new Set(prev);
      toClose.forEach(id => next.add(id));
      return next;
    });
  }, []); // 只在组件挂载时执行（从面板回来）

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || !canSend) return;
    sendMessage(text);
    setInput('');
  }, [input, canSend, sendMessage]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSend(); }
  }, [handleSend]);

  const handleCloseBubble = useCallback((id: string) => {
    setClosedIds(prev => new Set(prev).add(id));
  }, []);

  // 未关闭的 assistant 消息（排除启动时加载的历史消息）
  const activeBubbles = messages.filter(
    (m, idx) => m.role === 'assistant' && m.content && !closedIds.has(m.id) && idx >= historyLoadedCount
  );

  // 最后一个 assistant 消息的 ID
  const lastAssistantId = [...messages].reverse().find(m => m.role === 'assistant')?.id;

  return (
    <div className={styles.miniChat}>
      {/* 浮动气泡 */}
      <div className={styles.bubbleLayer}>
        {activeBubbles.map(m => (
          <FloatBubble
            key={m.id}
            message={m}
            isStreaming={isStreaming && m.id === lastAssistantId}
            onClose={handleCloseBubble}
          />
        ))}
      </div>

      {/* 迷你输入栏 */}
      <div className={styles.miniInputBar}>
        <input
          ref={inputRef}
          className={styles.miniInput}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="问点什么吧..."
          disabled={isStreaming}
          maxLength={2000}
        />
        <button
          className={`${styles.miniSendBtn} ${!canSend ? styles.miniSendDisabled : ''}`}
          onClick={handleSend}
          disabled={!canSend}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M2 8L14 2L10 14L8 10L2 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* 拖拽手柄 */}
      <DragHandle />
    </div>
  );
};

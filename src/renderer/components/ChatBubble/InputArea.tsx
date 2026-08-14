import React, { useState, useCallback, useRef } from 'react';
import styles from './ChatBubble.module.css';

interface InputAreaProps {
  onSend: (text: string) => void;
  isStreaming: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ onSend, isStreaming }) => {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = input.trim().length > 0 && !isStreaming;

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isStreaming) return;
    onSend(text);
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
  }, [input, isStreaming, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 80) + 'px';
  }, []);

  return (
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
          onClick={handleSend}
          disabled={!canSend}
          title="发送 (Enter)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 8L14 2L10 14L8 10L2 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
};

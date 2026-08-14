import React, { useEffect, useRef } from 'react';
import styles from './ContextMenu.module.css';

export interface ContextMenuItem {
  label: string;
  onClick?: () => void;
}

interface ContextMenuProps {
  items: ContextMenuItem[];
  position: { x: number; y: number } | null;
  onClose: () => void;
}

/**
 * 右键菜单组件
 * 在鼠标位置显示菜单选项
 */
export const ContextMenu: React.FC<ContextMenuProps> = ({ items, position, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭菜单
  useEffect(() => {
    if (!position) return;

    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    // 延迟添加事件，防止打开菜单的点击立即触发关闭
    setTimeout(() => {
      document.addEventListener('mousedown', handleClick);
      document.addEventListener('keydown', handleEscape);
    }, 0);

    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [position, onClose]);

  if (!position) {
    return null;
  }

  return (
    <div
      ref={menuRef}
      className={styles.contextMenu}
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      {items.map((item, index) => {
        // 分隔线
        if (item.label === 'separator') {
          return <div key={`sep-${index}`} className={styles.separator} />;
        }

        return (
          <div
            key={index}
            className={styles.menuItem}
            onClick={(e) => {
              e.stopPropagation();
              item.onClick?.();
            }}
          >
            <span className={styles.menuLabel}>{item.label}</span>
          </div>
        );
      })}
    </div>
  );
};

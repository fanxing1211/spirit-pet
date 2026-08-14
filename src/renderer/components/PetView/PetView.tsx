import React, { useEffect, useCallback, useState, useRef } from 'react';
import { usePetStore } from '../../stores/petStore';
import { useChatStore } from '../../stores/chatStore';
import { ContextMenu, ContextMenuItem } from '../common/ContextMenu';
import styles from './PetView.module.css';
import petImage from '../../assets/pet.png';

/* ------------------------------------------------------------------ */
/*  多帧精灵支持：如果你提供了差分 PNG，按这儿填文件名即可              */
/*  文件请放到 src/renderer/assets/frames/ 目录下                      */
/*  idle 用数组可以随机选一帧，其余状态按数组顺序轮播                    */
/* ------------------------------------------------------------------ */
type FrameConfig = {
  idle: string[];       // 待机帧，随机选取
  talking: string[];    // 说话口型
  wave: string[];       // 挥手
  bored: string[];      // 无聊
  clicked: string[];    // 点击反馈
};

const SPRITE_FRAMES: FrameConfig = {
  idle: [petImage],
  talking: [petImage],
  wave: [petImage],
  bored: [petImage],
  clicked: [petImage],
};

/* ---- 粒子 ---- */
interface Particle {
  id: number;
  x: number;
  y: number;
  type: 'heart' | 'sparkle';
}

/* ---- 帧轮播 hook ---- */
function useFrameLoop(frames: string[], active: boolean, interval = 400) {
  const [index, setIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const firstRef = useRef(true);

  useEffect(() => {
    if (frames.length <= 1) {
      setIndex(0);
      return;
    }
    if (active) {
      if (firstRef.current) {
        // 首次激活立刻切到第 1 帧（跳过 idle 头帧），方便出场动画
        firstRef.current = false;
        const next = (0 + 1) % frames.length;
        setIndex(next);
      }
      timerRef.current = setInterval(() => {
        setIndex(prev => (prev + 1) % frames.length);
      }, interval);
    } else {
      firstRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      setIndex(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [frames, active, interval]);

  return index;
}

export const PetView: React.FC = () => {
  const { animationState, setAnimationState } = usePetStore();
  const { setPanelOpen, clearMessages } = useChatStore();
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [idleFrame, setIdleFrame] = useState(0);
  const nextId = useRef(1);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // idle 帧随机切换
  useEffect(() => {
    if (animationState === 'idle' && SPRITE_FRAMES.idle.length > 1) {
      idleTimerRef.current = setInterval(() => {
        setIdleFrame(prev => (prev + 1) % SPRITE_FRAMES.idle.length);
      }, 3000 + Math.random() * 2000);
    } else {
      if (idleTimerRef.current) clearInterval(idleTimerRef.current);
      setIdleFrame(0);
    }
    return () => { if (idleTimerRef.current) clearInterval(idleTimerRef.current); };
  }, [animationState]);

  // talking / wave / bored / clicked 帧轮播
  const talkFrame = useFrameLoop(SPRITE_FRAMES.talking, animationState === 'talking', 350);
  const waveFrame = useFrameLoop(SPRITE_FRAMES.wave, animationState === 'waving', 250);
  const boredFrame = useFrameLoop(SPRITE_FRAMES.bored, animationState === 'bored', 600);
  const clickedFrames = SPRITE_FRAMES.clicked;

  // 30 秒无操作 → bored
  useEffect(() => {
    if (animationState !== 'idle') return;
    const t = setTimeout(() => {
      setAnimationState('bored');
      setTimeout(() => setAnimationState('idle'), 4000);
    }, 30000);
    return () => clearTimeout(t);
  }, [animationState, setAnimationState]);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const closeMenu = useCallback(() => setContextMenu(null), []);

  const spawnParticle = useCallback((x: number, y: number, type: 'heart' | 'sparkle') => {
    const id = nextId.current++;
    setParticles(prev => [...prev, { id, x, y, type }]);
    setTimeout(() => setParticles(prev => prev.filter(p => p.id !== id)), 900);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setAnimationState('clicked');
    const rect = wrapperRef.current?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : e.clientX;
    const y = rect ? rect.top + rect.height * 0.35 : e.clientY;
    spawnParticle(x, y, 'heart');
    setTimeout(() => spawnParticle(x + 14, y - 10, 'sparkle'), 120);
    setTimeout(() => setAnimationState('idle'), 500);
  }, [setAnimationState, spawnParticle]);

  // -- 根据状态选图 --
  const getCurrentFrame = (): string => {
    switch (animationState) {
      case 'talking': return SPRITE_FRAMES.talking[talkFrame] ?? petImage;
      case 'waving':  return SPRITE_FRAMES.wave[waveFrame] ?? petImage;
      case 'bored':   return SPRITE_FRAMES.bored[boredFrame] ?? petImage;
      case 'clicked': return clickedFrames[0] ?? petImage;
      default:        return SPRITE_FRAMES.idle[idleFrame] ?? petImage;
    }
  };

  const menuItems: ContextMenuItem[] = [
    {
      label: '打开聊天窗口',
      onClick: () => { setPanelOpen(true); window.electronAPI?.expandPanel(); closeMenu(); },
    },
    { label: 'separator' },
    {
      label: '切换置顶',
      onClick: async () => {
        const { useConfigStore } = await import('../../stores/configStore');
        const { alwaysOnTop, setAlwaysOnTop } = useConfigStore.getState();
        await setAlwaysOnTop(!alwaysOnTop);
        closeMenu();
      },
    },
    {
      label: '清空对话',
      onClick: () => {
        // 只清空本地 UI 和 MySQL 历史，不清空 AstrBot 会话/记忆
        clearMessages();
        require('../../services/dbService').dbService.clearSession();
        closeMenu();
      },
    },
    { label: 'separator' },
    { label: '退出', onClick: closeMenu },
  ];

  const animClass = styles[animationState];

  return (
    <>
      <div
        ref={wrapperRef}
        className={`${styles.petWrapper} ${animClass || styles.idle}`}
        onContextMenu={handleContextMenu}
        onClick={handleClick}
        onMouseEnter={() => setShowHint(true)}
        onMouseLeave={() => setShowHint(false)}
      >
        <div className={styles.petGlow} />
        <div className={styles.petCharacter}>
          <img
            src={getCurrentFrame()}
            alt="灵伴"
            className={styles.petImage}
            draggable={false}
          />
        </div>
        <div className={styles.shadow} />
        {showHint && animationState === 'idle' && (
          <div className={styles.hint}>摸摸头~</div>
        )}
      </div>

      {particles.map(p => (
        <div
          key={p.id}
          className={`${styles.particle} ${p.type === 'heart' ? styles.heart : styles.sparkle}`}
          style={{ left: p.x, top: p.y }}
        />
      ))}

      <ContextMenu items={menuItems} position={contextMenu} onClose={closeMenu} />
    </>
  );
};

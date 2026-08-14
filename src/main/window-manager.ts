import { BrowserWindow, screen } from 'electron';
import * as path from 'path';

const COMPACT_W = 340;
const COMPACT_H = 240;
const PANEL_W = 380;
const PANEL_H = 470;

export class WindowManager {
  public petWindow: BrowserWindow | null = null;

  createPetWindow(): BrowserWindow {
    if (this.petWindow) return this.petWindow;

    const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize;
    const savedPos = (global as any).__store?.get('pet.position') as { x: number; y: number } | undefined;
    const defaultX = sw - COMPACT_W - 30;
    const defaultY = sh - COMPACT_H - 50;

    this.petWindow = new BrowserWindow({
      width: COMPACT_W,
      height: COMPACT_H,
      x: savedPos?.x && savedPos.x > 0 && savedPos.x < sw - 50 ? savedPos.x : defaultX,
      y: savedPos?.y && savedPos.y > 0 && savedPos.y < sh - 50 ? savedPos.y : defaultY,
      transparent: true,
      frame: false,
      resizable: false,
      minimizable: false,
      maximizable: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      hasShadow: false,
      type: 'toolbar',
      webPreferences: {
        preload: path.join(__dirname, '..', 'preload', 'index.js'),
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    this.petWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));

    this.petWindow.on('minimize', (e: Event) => {
      e.preventDefault();
      this.petWindow?.restore();
    });

    this.petWindow.on('moved', () => {
      if (!this.petWindow) return;
      const [x, y] = this.petWindow.getPosition();
      (global as any).__store?.set('pet.position', { x, y });
    });

    this.petWindow.on('closed', () => { this.petWindow = null; });

    return this.petWindow;
  }

  expandToPanel(): void {
    if (!this.petWindow) return;
    const bounds = this.petWindow.getBounds();
    const sb = screen.getPrimaryDisplay().workAreaSize;

    // 保持宠物位置不变（窗口中心位置不变）
    const cx = bounds.x + bounds.width / 2;
    const cy = bounds.y + bounds.height / 2;
    let newX = Math.round(cx - PANEL_W / 2);
    let newY = Math.round(cy - PANEL_H / 2);

    newX = Math.max(0, Math.min(newX, sb.width - PANEL_W));
    newY = Math.max(0, Math.min(newY, sb.height - PANEL_H));

    this.petWindow.setBounds({ x: newX, y: newY, width: PANEL_W, height: PANEL_H });
    (global as any).__store?.set('pet.position', { x: newX, y: newY });
  }

  collapseToCompact(): void {
    if (!this.petWindow) return;
    const bounds = this.petWindow.getBounds();
    const sb = screen.getPrimaryDisplay().workAreaSize;

    // 从面板中心收缩回紧凑尺寸
    const cx = bounds.x + bounds.width / 2;
    const cy = bounds.y + bounds.height / 2;
    let newX = Math.round(cx - COMPACT_W / 2);
    let newY = Math.round(cy - COMPACT_H / 2);

    newX = Math.max(0, Math.min(newX, sb.width - COMPACT_W));
    newY = Math.max(0, Math.min(newY, sb.height - COMPACT_H));

    this.petWindow.setBounds({ x: newX, y: newY, width: COMPACT_W, height: COMPACT_H });
    (global as any).__store?.set('pet.position', { x: newX, y: newY });
  }

  setAlwaysOnTop(alwaysOnTop: boolean): void {
    this.petWindow?.setAlwaysOnTop(alwaysOnTop);
  }

  destroyAll(): void {
    this.petWindow?.close();
    this.petWindow = null;
  }
}

import { ComponentType } from 'react';
import { WindowListResponse } from './response';

export interface WindowApplication {
  width: number;
  height: number;
  windowId: string | undefined;
}

export interface WindowProps {
  id: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  isActive: boolean;
  children: ReactNode;
}

export interface Window {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  content: ComponentType<WindowApplication>;
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  previousState?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface WindowCardProps {
  window: Pick<Window, 'id' | 'title' | 'isMinimized'>;
}

export interface WindowStore {
  windows: Window[];
  maxZIndex: number;
  activeWindowId: string | null;

  createWindow: (
    windowId: string,
    title: string,
    x: number,
    y: number,
    content: ComponentType<WindowApplication>,
    width: number,
    height: number,
    zIndex: number,
  ) => string;
  closeWindow: (id: string | undefined) => void;
  focusWindow: (id: string | undefined) => void;
  moveWindow: (id: string | undefined, x: number, y: number) => void;
  resizeWindow: (id: string, width: number, height: number) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  setWindowsFromServer: (windows: WindowListResponse['windows']) => void;
  updateWindowFromServer: (data: WindowUpdateData) => void;
}

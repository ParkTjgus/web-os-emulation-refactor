import { useEffect, useState } from 'react';
import { useWindowStore } from '@/store/windowStore';
import { useThrottledEventSender } from '@/hooks/event/useThrottledEventSender';
import { windowCloseAPI, windowUpdateAPI } from '@/apis/windowApi';
import { useFetch } from '@/hooks/common/useFetch';
import { userName } from '@/constants/constants';
import { useSessionStore } from '@/store/sessionStore';
import { WindowCloseResponse, WindowUpdateResponse } from '@/types/response';

interface UseWindowHandlersProps {
  id: string;
  width?: number;
  height?: number;
  isMaximized?: boolean;
  isActive?: boolean;
  windowRef?: React.RefObject<HTMLDivElement | null>;
}

export const useWindowHandlers = ({
  id,
  width = 0,
  height = 0,
  isMaximized = false,
  isActive = false,
  windowRef,
}: UseWindowHandlersProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const { closeWindow, focusWindow, moveWindow, minimizeWindow, maximizeWindow, resizeWindow, restoreWindow } =
    useWindowStore();
  const { sendMouseDown, sendMouseMove, sendMouseUp, sendResize } = useThrottledEventSender(16);
  const sessionId = useSessionStore((state) => state.sessionId);

  const { execute: executeWindowUpdate } = useFetch<
    WindowUpdateResponse,
    {
      username: string;
      windowId: string;
      sessionId?: string;
      position?: { x: number; y: number };
      size?: { width: number; height: number };
      zIndex?: number;
      isMinimized?: boolean;
      isMaximized?: boolean;
    }
  >();
  const { execute: executeWindowClose } = useFetch<WindowCloseResponse, { windowId: string; username: string }>();

  /* 드래그 처리 */
  useEffect(() => {
    if (!isDragging) {
      return;
    }

    const handleMouseDown = (e: MouseEvent) => {
      if (isMaximized) {
        return;
      }

      e.stopPropagation();
      sendMouseDown(id.toString(), { x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isMaximized) {
        return;
      }

      e.stopPropagation();

      const newX = e.clientX - dragOffset.x;
      const newY = Math.max(0, e.clientY - dragOffset.y);
      moveWindow(id, newX, newY);

      sendMouseMove(id.toString(), { x: newX, y: newY });
    };

    const handleMouseUp = async (e: MouseEvent) => {
      setIsDragging(false);
      e.stopPropagation();

      sendMouseUp(id.toString(), { x: e.clientX, y: e.clientY });

      /* 드래그 종료 시 서버에 최종 위치 업데이트 */
      const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

      if (currentWindow) {
        try {
          await executeWindowUpdate(windowUpdateAPI, {
            username: userName,
            windowId: id,
            sessionId,
            position: { x: currentWindow.x, y: currentWindow.y },
          });
        } catch (error) {
          console.error('윈도우 위치 업데이트 실패:', error);
        }
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    isDragging,
    dragOffset,
    id,
    moveWindow,
    isMaximized,
    sendMouseDown,
    sendMouseMove,
    sendMouseUp,
    sessionId,
    executeWindowUpdate,
  ]);

  /* 리사이즈 처리 */
  useEffect(() => {
    if (!isResizing) {
      return;
    }

    const handleMouseDown = (e: MouseEvent) => {
      e.stopPropagation();
      sendMouseDown(id.toString(), { x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      const newWidth = Math.max(300, resizeStart.width + deltaX);
      const newHeight = Math.max(200, resizeStart.height + deltaY);

      resizeWindow(id, newWidth, newHeight);
      sendResize(id.toString(), { width: newWidth, height: newHeight });
    };

    const handleMouseUp = async (e: MouseEvent) => {
      setIsResizing(false);
      e.stopPropagation();
      sendMouseUp(id.toString(), { x: e.clientX, y: e.clientY });

      /* 리사이즈 종료 시 서버에 최종 크기 업데이트 */
      const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

      if (currentWindow) {
        try {
          await executeWindowUpdate(windowUpdateAPI, {
            username: userName,
            windowId: id,
            sessionId,
            size: { width: currentWindow.width, height: currentWindow.height },
          });
        } catch (error) {
          console.error('윈도우 크기 업데이트 실패:', error);
        }
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [
    isResizing,
    resizeStart,
    id,
    resizeWindow,
    sendMouseDown,
    sendMouseMove,
    sendMouseUp,
    sessionId,
    executeWindowUpdate,
  ]);

  const handleTitleBarMouseDown = async (e: React.MouseEvent) => {
    if (e.button !== 0 || !windowRef) {
      return;
    }

    const rect = windowRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
    focusWindow(id);

    /* 포커스 변경 시 서버에 zIndex 업데이트 */
    if (!isActive) {
      const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

      if (currentWindow) {
        try {
          await executeWindowUpdate(windowUpdateAPI, {
            username: userName,
            windowId: id,
            sessionId,
            zIndex: currentWindow.zIndex,
          });
        } catch (error) {
          console.error('윈도우 zIndex 업데이트 실패:', error);
        }
      }
    }
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (isMaximized) {
      return;
    }

    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width,
      height,
    });
    setIsResizing(true);
  };

  const handleWindowClick = async () => {
    if (!isActive) {
      focusWindow(id);
      /* 포커스 변경 시 서버에 zIndex 업데이트 */
      const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

      if (currentWindow) {
        try {
          await executeWindowUpdate(windowUpdateAPI, {
            username: userName,
            windowId: id,
            sessionId,
            zIndex: currentWindow.zIndex,
          });
        } catch (error) {
          console.error('윈도우 zIndex 업데이트 실패:', error);
        }
      }
    }
  };

  const handleClose = async (e: React.MouseEvent) => {
    e.stopPropagation();
    closeWindow(id);

    /* 서버에 윈도우 삭제 요청 */
    try {
      await executeWindowClose(windowCloseAPI, {
        windowId: id,
        username: userName,
      });
    } catch (error) {
      console.error('윈도우 삭제 실패:', error);
    }
  };

  const handleMinimize = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    minimizeWindow(id);

    /* 최소화 상태 서버 업데이트 */
    try {
      await executeWindowUpdate(windowUpdateAPI, {
        username: userName,
        windowId: id,
        sessionId,
        isMinimized: true,
      });
    } catch (error) {
      console.error('윈도우 최소화 업데이트 실패:', error);
    }
  };

  const handleRestore = async (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }

    restoreWindow(id);
    /* 복원 상태 및 포커스 서버 업데이트 */
    const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

    if (currentWindow) {
      try {
        await executeWindowUpdate(windowUpdateAPI, {
          username: userName,
          windowId: id,
          sessionId,
          isMinimized: false,
          zIndex: currentWindow.zIndex,
        });
      } catch (error) {
        console.error('윈도우 복원 업데이트 실패:', error);
      }
    }
  };

  const handleMaximize = async (e: React.MouseEvent) => {
    e.stopPropagation();
    maximizeWindow(id);
    /* 최대화 상태 서버 업데이트 */
    const currentWindow = useWindowStore.getState().windows.find((w) => w.id === id);

    if (currentWindow) {
      try {
        await executeWindowUpdate(windowUpdateAPI, {
          username: userName,
          windowId: id,
          sessionId,
          isMaximized: currentWindow.isMaximized,
          position: currentWindow.isMaximized ? { x: 0, y: 0 } : { x: currentWindow.x, y: currentWindow.y },
          size: currentWindow.isMaximized
            ? { width: window.innerWidth, height: window.innerHeight - 48 }
            : { width: currentWindow.width, height: currentWindow.height },
        });
      } catch (error) {
        console.error('윈도우 최대화 업데이트 실패:', error);
      }
    }
  };

  return {
    handleTitleBarMouseDown,
    handleResizeMouseDown,
    handleWindowClick,
    handleClose,
    handleMinimize,
    handleRestore,
    handleMaximize,
  };
};

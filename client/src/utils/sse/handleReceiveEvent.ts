import { useWindowStore } from '@/store/windowStore';

interface ReceiveEventData {
  windowId?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

interface ReceiveEvent {
  eventType: string;
  data?: ReceiveEventData;
}

/**
 * @param event SSE 스트림에서 받은 원본 이벤트 객체
 */
export function handleReceiveEvent(event: ReceiveEvent): void {
  const { eventType, data } = event;

  switch (eventType) {
    case 'MOUSE_MOVE': {
      const { windowId, x, y } = data || {};

      if (!windowId || typeof x !== 'number' || typeof y !== 'number') {
        return;
      }

      const store = useWindowStore.getState();
      const windowState = store.windows.find((w) => w.id === windowId);

      if (windowState) {
        store.updateWindowFromServer({
          windowId,
          x,
          y,
          width: windowState.width,
          height: windowState.height,
          zIndex: windowState.zIndex,
          isMinimized: windowState.isMinimized,
          isMaximized: windowState.isMaximized,
        });
      }

      break;
    }

    case 'WINDOW_RESIZE': {
      const { windowId, width, height } = data || {};

      if (!windowId || typeof width !== 'number' || typeof height !== 'number') {
        return;
      }

      const store = useWindowStore.getState();
      const windowState = store.windows.find((w) => w.id === windowId);

      if (windowState) {
        store.updateWindowFromServer({
          windowId,
          x: windowState.x,
          y: windowState.y,
          width,
          height,
          zIndex: windowState.zIndex,
          isMinimized: windowState.isMinimized,
          isMaximized: windowState.isMaximized,
        });
      }

      break;
    }

    default:
      break;
  }
}

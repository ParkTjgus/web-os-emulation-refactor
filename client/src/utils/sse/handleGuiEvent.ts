import { useWindowStore } from '@/store/windowStore';
import { GuiEvent, GuiEventWindowPayload } from '@/types/gui-event';
import { useSessionStore } from '@/store/sessionStore';
import { windowListAPI } from '@/apis/windowApi';
import { getContentComponent } from '@/utils/windows/getContentComponent';
import { WindowCreateResponse } from '@/types/response';
import { handleFileSystemEvent } from './handleFileSystemEvent';

/**
 * SSE에서 받은 GUI 이벤트를 windowStore에 반영한다.
 * 서버가 항상 windows 배열을 내려줌
 */
async function syncWindowsFromServer() {
  try {
    const response = await windowListAPI();

    if (!(response instanceof Response)) {
      console.error('[SSE] windowListAPI 호출 결과가 Response가 아닙니다.', response);

      return;
    }

    const responseData = await response.json().catch((err) => {
      console.error('[SSE] windowListAPI 응답 JSON 파싱 실패', err);

      return null;
    });

    /* 응답 구조: { status, message, timestamp, data: { windows: [...] } } */
    const windows = responseData?.data?.windows;

    if (!Array.isArray(windows)) {
      console.error('[SSE] windowListAPI 응답에 windows가 없습니다.', responseData);

      return;
    }

    useWindowStore.getState().setWindowsFromServer(windows);
  } catch (error) {
    console.error('[SSE] windowListAPI 호출 중 오류', error);
  }
}

/**
 * 서버 window 객체를 클라이언트 Window 형식으로 변환
 */
function convertServerWindowToClient(
  serverWindow: GuiEventWindowPayload,
): ReturnType<typeof useWindowStore.getState>['windows'][0] | null {
  if (!serverWindow) {
    return null;
  }

  const windowId = String(serverWindow.id);
  const windowTitle = serverWindow.title || serverWindow.type;
  const contentComponent = getContentComponent(serverWindow.type);

  return {
    id: windowId,
    title: windowTitle,
    x: serverWindow.position.x,
    y: serverWindow.position.y,
    width: serverWindow.size.width,
    height: serverWindow.size.height,
    zIndex: serverWindow.zIndex,
    content: contentComponent,
    isMinimized: Boolean(serverWindow.isMinimized),
    isMaximized: Boolean(serverWindow.isMaximized),
  };
}

export async function handleGuiEvent(event: GuiEvent): Promise<void> {
  // 파일 시스템 이벤트 분기 처리
  if (event.type.startsWith('fs_')) {
    // FileSystemEvent로 타입 좁히기
    if (
      event.type === 'fs_file_created' ||
      event.type === 'fs_file_updated' ||
      event.type === 'fs_file_deleted' ||
      event.type === 'fs_dir_created' ||
      event.type === 'fs_dir_deleted' ||
      event.type === 'fs_dir_changed' ||
      event.type === 'fs_state'
    ) {
      await handleFileSystemEvent(event);

      return;
    }
  }

  // 기존 윈도우 이벤트 처리
  const store = useWindowStore.getState();

  switch (event.type) {
    /** SSE 연결 확인 */
    case 'connected': {
      if (event.sessionId) {
        useSessionStore.getState().setSessionId(event.sessionId);
        console.log(`[SSE] connected - session: ${event.sessionId}`);
      }

      break;
    }

    /**
     * 전체 윈도우 목록 전달
     * 서버가 항상 windows 배열을 내려줌
     */
    case 'window_state': {
      if (!event.windows) {
        console.warn('[SSE] window_state 이벤트에 windows가 없어 REST 재조회합니다.');
        await syncWindowsFromServer();

        return;
      }

      store.setWindowsFromServer(event.windows);
      break;
    }

    /**
     * 윈도우 생성 - diff 연산
     * 서버가 window 객체를 보내주지 않으면 전체 재조회
     */
    case 'window_created': {
      if (!event.openedWindowId) {
        console.warn('[SSE] window_created 이벤트에 openedWindowId가 없어 REST 재조회합니다.');
        await syncWindowsFromServer();

        return;
      }

      if (Array.isArray(event.window) && event.window.length > 0) {
        const firstWindow = event.window[0] as WindowCreateResponse;

        /* zIndex가 있으면 diff 업데이트, 없으면 전체 재조회 */
        if (typeof firstWindow.zIndex === 'number') {
          const windowData = {
            id: String(firstWindow.id),
            type: String(firstWindow.type),
            position: firstWindow.position,
            size: firstWindow.size,
            zIndex: firstWindow.zIndex,
            isMinimized: firstWindow.isMinimized ?? false,
            isMaximized: firstWindow.isMaximized ?? false,
            isFocused: firstWindow.isFocused ?? false,
            title: firstWindow.content || firstWindow.type,
          };

          const clientWindow = convertServerWindowToClient(windowData as GuiEventWindowPayload);

          if (clientWindow) {
            const state = store;
            const exists = state.windows.some((w) => w.id === clientWindow.id);

            if (!exists) {
              store.createWindow(
                clientWindow.id,
                clientWindow.title,
                clientWindow.x,
                clientWindow.y,
                clientWindow.content,
                clientWindow.width,
                clientWindow.height,
                clientWindow.zIndex,
              );
            }
          }
        } else {
          // zIndex가 없으면 전체 재조회
          await syncWindowsFromServer();
        }
      } else {
        // window 배열이 없으면 전체 재조회
        await syncWindowsFromServer();
      }

      break;
    }

    /**
     * 윈도우 업데이트 - diff 연산
     */
    case 'window_updated': {
      if (!event.window || !event.updatedWindowId) {
        console.warn('[SSE] window_updated 이벤트에 window 정보가 없어 REST 재조회합니다.');
        await syncWindowsFromServer();

        return;
      }

      const clientWindow = convertServerWindowToClient(event.window);

      if (clientWindow) {
        store.updateWindowFromServer({
          windowId: clientWindow.id,
          x: clientWindow.x,
          y: clientWindow.y,
          width: clientWindow.width,
          height: clientWindow.height,
          zIndex: clientWindow.zIndex,
          isMinimized: clientWindow.isMinimized,
          isMaximized: clientWindow.isMaximized,
        });
      }

      break;
    }

    /**
     * 윈도우 삭제 - diff 연산
     */
    case 'window_deleted': {
      if (!event.deletedWindowId) {
        console.warn('[SSE] window_deleted 이벤트에 deletedWindowId가 없어 REST 재조회합니다.');
        await syncWindowsFromServer();

        return;
      }

      store.closeWindow(event.deletedWindowId);
      break;
    }

    default:
      console.warn('[SSE] 알 수 없는 이벤트 타입:', event.type);
  }
}

import { API_BASE_URL, userName } from '@/constants/constants';
import { GuiEventData } from '@/types/guiEventData';
import { useSessionStore } from '@/store/sessionStore';

/**
 * 서버에 클라이언트 이벤트를 전송하는 함수
 * @param eventType - 이벤트 타입 (예: 'KEY_DOWN', 'MOUSE_MOVE', 'WINDOW_RESIZE')
 * @param data - 이벤트와 관련된 데이터
 */
export async function sendClientEvent(eventType: string, windowId: string, data: GuiEventData): Promise<void> {
  const serverUrl = `${API_BASE_URL}/system/gui/event`;
  const sessionId = useSessionStore.getState().sessionId;

  try {
    // 서버에 이벤트 데이터와 페이로드를 POST 요청으로 전송합니다.
    const response = await fetch(serverUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName: userName,
        sessionId: sessionId || undefined,
        eventType,
        windowId,
        data,
      }),
    });

    if (!response.ok) {
      // 4xx, 5xx 에러 처리
      const errorBody = await response.text();
      throw new Error(`Server event handler failed: ${response.status} - ${errorBody}`);
    }

    // 성공적으로 요청을 보낸 후, 상태 변경은 SSE를 통해 수신될 것입니다.
  } catch (error) {
    console.error(`[Event API] Failed to send event ${eventType}:`, error);
    // 프로덕션 환경에서는 사용자에게 오류를 알리는 로직을 추가할 수 있습니다.
  }
}

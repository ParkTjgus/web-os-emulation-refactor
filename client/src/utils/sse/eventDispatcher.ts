import { handleGuiEvent } from './handleGuiEvent';
import { handleReceiveEvent } from './handleReceiveEvent';
import { GuiEvent } from '@/types/gui-event';

interface ReceiveEventData {
  eventType: string;
  [key: string]: unknown;
}

/**
 * SSE 이벤트를 수신했을 때 이벤트의 종류에 따라 핸들러 분배
 * @param parsedData SSE 스트림에서 받은 원본 이벤트 객체
 */
export const sseEventDispatcher = (parsedData: unknown) => {
  // 타입 가드: parsedData가 객체인지 확인
  if (typeof parsedData !== 'object' || parsedData === null) {
    console.warn('[SSE Dispatcher] 유효하지 않은 이벤트 데이터:', parsedData);

    return;
  }

  const data = parsedData as Record<string, unknown>;

  // ReceiveEvent 타입 가드: eventType 속성이 있으면 ReceiveEvent
  if ('eventType' in data && typeof data.eventType === 'string') {
    if (['MOUSE_DOWN', 'MOUSE_MOVE', 'MOUSE_UP', 'WINDOW_RESIZE'].includes(data.eventType)) {
      handleReceiveEvent(data as ReceiveEventData);
    } else {
      console.warn('[SSE Dispatcher] 알 수 없는 ReceiveEvent 타입:', data.eventType);
    }
  } else if ('type' in data && typeof data.type === 'string') {
    // GuiEvent 타입 (unknown으로 먼저 변환 후 GuiEvent로 변환)
    void handleGuiEvent(data as unknown as GuiEvent);
  } else {
    console.warn('[SSE Dispatcher] 알 수 없는 구조의 이벤트:', parsedData);
  }
};

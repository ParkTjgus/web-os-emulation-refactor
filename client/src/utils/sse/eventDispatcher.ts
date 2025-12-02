import { handleGuiEvent } from './handleGuiEvent';
import { handleReceiveEvent } from './handleReceiveEvent';

interface SseEventData {
  eventType?: string;
  type?: string;
  [key: string]: unknown;
}

/**
 * SSE 이벤트를 수신했을 때 이벤트의 종류에 따라 핸들러 분배
 * @param parsedData SSE 스트림에서 받은 원본 이벤트 객체
 */
export const sseEventDispatcher = (parsedData: SseEventData) => {
  if (
    parsedData.eventType &&
    ['MOUSE_DOWN', 'MOUSE_MOVE', 'MOUSE_UP', 'WINDOW_RESIZE'].includes(parsedData.eventType)
  ) {
    handleReceiveEvent(parsedData);
  } else if (parsedData.type) {
    void handleGuiEvent(parsedData);
  } else {
    console.warn('[SSE Dispatcher] 알 수 없는 구조의 이벤트:', parsedData);
  }
};

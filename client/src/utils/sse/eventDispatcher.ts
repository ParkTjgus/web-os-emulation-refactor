import { handleGuiEvent } from './handleGuiEvent';
import { handleReceiveEvent } from './handleReceiveEvent';

/**
 * SSE 이벤트를 수신했을 때 이벤트의 종류에 따라 핸들러 분배
 * @param parsedData SSE 스트림에서 받은 원본 이벤트 객체
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const sseEventDispatcher = (parsedData: any) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  if (['MOUSE_DOWN', 'MOUSE_MOVE', 'MOUSE_UP', 'WINDOW_RESIZE'].includes(parsedData.eventType)) {
    handleReceiveEvent(parsedData);
  } else if (parsedData.type) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    void handleGuiEvent(parsedData);
  } else {
    console.warn('[SSE Dispatcher] 알 수 없는 구조의 이벤트:', parsedData);
  }
};

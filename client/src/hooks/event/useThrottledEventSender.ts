import { useCallback, useEffect, useMemo, useRef } from 'react';
import { sendClientEvent } from '@/apis/eventApi';
import { GuiEventData } from '@/types/guiEventData';

/**
 * 클라이언트 이벤트를 Throttling하여 서버에 전송하는 커스텀 훅.
 * Leading-Edge와 Trailing-Edge를 모두 지원하여 마지막 상태값 유실을 방지
 * @param throttleMs - 스로틀링을 적용할 시간 간격 (밀리초).
 * @returns windowId와 data를 인자로 받는 스로틀링된 이벤트 전송 함수들.
 */
export function useThrottledEventSender(throttleMs: number = 16) {
  // 이벤트 타입별로 마지막 실행 시간과 타이머 관리
  // Key: eventType (예: 'MOUSE_MOVE', 'KEY_DOWN')
  const throttleState = useRef<Map<string, { lastTime: number; timerId: NodeJS.Timeout | null }>>(new Map());

  useEffect(() => {
    return () => {
      throttleState.current.forEach((state) => {
        if (state.timerId) {
          clearTimeout(state.timerId);
        }
      });
    };
  }, []);

  // throttledSender 함수의 시그니처를 ThrottledEventSender에 맞게 수정
  const throttledSender = useCallback(
    (eventType: string, windowId: string, data: GuiEventData) => {
      const now = Date.now();

      if (!throttleState.current.has(eventType)) {
        throttleState.current.set(eventType, { lastTime: 0, timerId: null });
      }

      const state = throttleState.current.get(eventType)!;
      const remainingTime = throttleMs - (now - state.lastTime);

      const execute = () => {
        void sendClientEvent(eventType, windowId, data);
        state.lastTime = Date.now();
        state.timerId = null;
      };

      if (remainingTime <= 0) {
        if (state.timerId) {
          clearTimeout(state.timerId);
          state.timerId = null;
        }

        execute();
      } else {
        if (state.timerId) {
          clearTimeout(state.timerId);
        }

        state.timerId = setTimeout(() => {
          execute();
        }, remainingTime);
      }
    },
    [throttleMs],
  );

  // 반환되는 객체의 타입도 ThrottledEventSender로 지정
  const eventSenders = useMemo(
    () => ({
      sendKeyDown: (windowId: string, data: GuiEventData) => throttledSender('KEY_DOWN', windowId, data),
      sendKeyUp: (windowId: string, data: GuiEventData) => throttledSender('KEY_UP', windowId, data),
      sendMouseDown: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_DOWN', windowId, data),
      sendMouseMove: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_MOVE', windowId, data),
      sendResize: (windowId: string, data: GuiEventData) => throttledSender('WINDOW_RESIZE', windowId, data),
      sendMouseUp: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_UP', windowId, data),
    }),
    [throttledSender],
  );

  return eventSenders;
}

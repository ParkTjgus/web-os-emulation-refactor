import { useCallback, useEffect, useMemo, useRef } from 'react';
import { sendClientEvent } from '@/apis/eventApi';
import { GuiEventData } from '@/types/guiEventData';

/**
 * 클라이언트 이벤트를 Leading-Edge Throttling 방식으로 스로틀링하여 서버에 전송하는 커스텀 훅.
 * @param throttleMs - 스로틀링을 적용할 시간 간격 (밀리초).
 * @returns windowId와 data를 인자로 받는 스로틀링된 이벤트 전송 함수들.
 */
export function useThrottledEventSender(throttleMs: number = 16) {
  const lastTimeRef = useRef(0);
  const timerIdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // throttledSender 함수의 시그니처를 ThrottledEventSender에 맞게 수정
  const throttledSender = useCallback(
    (eventType: string, windowId: string, data: GuiEventData) => {
      // windowId와 data를 인자로 받도록 수정
      const now = Date.now();
      const lastTime = lastTimeRef.current;
      const remainingTime = throttleMs - (now - lastTime);

      if (remainingTime <= 0) {
        if (timerIdRef.current) {
          clearTimeout(timerIdRef.current);
          timerIdRef.current = null;
        }

        // sendClientEvent 호출 시, windowId와 data를 정확하게 전달
        void sendClientEvent(eventType, windowId, data);
        lastTimeRef.current = now;
      } else {
        // 이벤트 무시
      }
    },
    [throttleMs],
  );

  useEffect(() => {
    return () => {
      if (timerIdRef.current) {
        clearTimeout(timerIdRef.current);
      }
    };
  }, []);

  // 반환되는 객체의 타입도 ThrottledEventSender로 지정
  const eventSenders = useMemo(
    () => ({
      sendKeyDown: (windowId: string, data: GuiEventData) => throttledSender('KEY_DOWN', windowId, data),
      sendKeyUp: (windowId: string, data: GuiEventData) => throttledSender('KEY_UP', windowId, data),
      sendMouseDown: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_DOWN', windowId, data),
      sendMouseMove: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_MOVE', windowId, data),
      sendMouseUp: (windowId: string, data: GuiEventData) => throttledSender('MOUSE_UP', windowId, data),
    }),
    [throttledSender],
  );

  return eventSenders;
}

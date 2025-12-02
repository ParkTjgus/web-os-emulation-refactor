import { GuiEvent } from '@/types/gui-event';
import { useCallback, useEffect, useRef } from 'react';

// 재연결 시도 간격 (밀리초)
const RECONNECT_INTERVAL_MS = 2000;
// 최대 재연결 시도 횟수
const MAX_RECONNECT_ATTEMPTS = 5;

interface SseOptions {
  enabled?: boolean;
}

/**
 * SSE 연결을 관리하고 자동 재연결 로직을 포함하는 Custom Hook
 * 서버로부터 어떤 메시지라도 수신되면 연결 상태가url: string, onMessage: (event: GuiEvent) => void, p0: { enabled: boolean; }
 * * @param url SSE 엔드포인트 URL
 * @param onMessage 서버에서 메시지 수신 시 실행될 콜백 함수
 * @param options.enabled SSE 연결 활성화 여부 (기본값: true)
 */
export const useSseClient = (
  url: string,
  onMessage: (event: GuiEvent) => void,
  options: SseOptions = { enabled: true },
) => {
  const { enabled } = options;
  // EventSource 인스턴스 저장
  const eventSourceRef = useRef<EventSource | null>(null);
  // 현재 재연결 시도 횟수
  const reconnectAttemptsRef = useRef(0);
  // 재연결 타이머 ID
  const reconnectTimerRef = useRef<number | null>(null);

  // 연결을 시도하고 이벤트 핸들러를 등록하는 핵심 함수
  const connect = useCallback(() => {
    if (eventSourceRef.current && eventSourceRef.current.readyState === EventSource.OPEN) {
      console.debug('[SSE] connection이 이미 열려있습니다. 새로운 연결을 시도하지 않습니다.');

      return;
    }

    // 기존 연결 정리
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    const newEventSource = new EventSource(url);
    eventSourceRef.current = newEventSource;

    //console.log(`[SSE] ${reconnectAttemptsRef.current === 0 ? 'Initial' : 'Re'}connection attempt to ${url}...`);

    // --- 2. 이벤트 핸들러 등록 ---

    // A. 메시지 수신: 어떤 메시지든 받으면 카운트 리셋 (묵시적 Heartbeat)
    newEventSource.onmessage = (e) => {
      try {
        // 메시지가 정상적으로 수신되었으므로, 에러 카운트 리셋
        reconnectAttemptsRef.current = 0;

        const payload = JSON.parse(String(e.data)) as GuiEvent;
        // 실제 이벤트 처리
        onMessage(payload);
      } catch (error) {
        console.error('[SSE] Error parsing data:', error);
        // 파싱 오류가 발생했더라도 연결 자체는 유지되었을 수 있으므로 카운트 리셋은 유지
      }
    };

    // B. 연결 성공
    newEventSource.onopen = () => {
      //console.log('[SSE] Connection established successfully. Resetting attempts.');
      reconnectAttemptsRef.current = 0;

      // 성공 시, 재연결 타이머가 실행 중이었다면 취소
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    // C. 연결 오류 및 재연결 로직 (onerror 중심)
    newEventSource.onerror = (error) => {
      console.error('[SSE] Connection error or closed:', error);
      newEventSource.close(); // 현재 연결 명시적으로 닫기

      if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttemptsRef.current += 1;
        console.warn(
          `[SSE] Error detected. Reconnecting in ${RECONNECT_INTERVAL_MS / 1000}s. Attempt: ${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS}`,
        );

        // 일정 시간 후 재연결 시도
        reconnectTimerRef.current = setTimeout(connect, RECONNECT_INTERVAL_MS) as unknown as number;
      } else {
        console.error('[SSE] Max reconnect attempts reached (5 times). Please check the server status.');
        // 사용자에게 알림은 필요에 따라 커스터마이징
      }
    };
  }, [url, onMessage]);

  // 컴포넌트 마운트/언마운트 및 enabled 상태 변경 시 연결 및 정리 로직
  useEffect(() => {
    if (enabled) {
      connect();

      return () => {
        //console.log('[SSE] Component unmounting or disabled. Closing connection.');
        eventSourceRef.current?.close();

        if (reconnectTimerRef.current !== null) {
          clearTimeout(reconnectTimerRef.current);
        }
      };
    }
  }, [connect, enabled]);
};

import { useEffect, useRef } from 'react';
import { RouterProvider } from 'react-router-dom';
import router from './router';
import { sseUrl, userName } from './constants/constants';

// GUI 이벤트 핸들러 (상태 관리 로직이 포함될 곳)
import { handleGuiEvent } from '@/utils/sse/handleGuiEvent';
import { useInitialWindows } from '@/hooks/windows/useInitialWindows';
import { useSystemStore } from '@/store/systemStore';
import { GuiEvent } from '@/types/gui-event';

function App() {
  const isBooted = useSystemStore((state) => state.isBooted);
  const eventSourceRef = useRef<EventSource | null>(null);

  // 부팅 완료 시에만 SSE 연결
  useEffect(() => {
    if (!isBooted) {
      // 부팅되지 않았으면 연결 해제
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }

      return;
    }

    // 이미 연결되어 있으면 재연결하지 않음
    if (eventSourceRef.current && eventSourceRef.current.readyState === EventSource.OPEN) {
      return;
    }

    // SSE 연결 시작
    const eventSource = new EventSource(sseUrl);
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (e) => {
      try {
        const payload = JSON.parse(String(e.data)) as GuiEvent;
        handleGuiEvent(payload);
      } catch (error) {
        console.error('[SSE] 메시지 파싱 오류:', error);
      }
    };

    eventSource.onopen = () => {
      console.info('[SSE] 연결 성공');
    };

    eventSource.onerror = (error) => {
      console.error('[SSE] 연결 오류:', error);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [isBooted]);

  useInitialWindows(userName);

  return <RouterProvider router={router} />;
}

export default App;

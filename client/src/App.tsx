import { RouterProvider } from 'react-router-dom';
import router from './router';
import { sseUrl, userName } from '@constants/constants';
import { useSseClient } from '@hooks/sse/useSseClient';

// GUI 이벤트 핸들러 (상태 관리 로직이 포함될 곳)
import { handleGuiEvent } from '@/utils/sse/handleGuiEvent';
import { useInitialWindows } from '@/hooks/windows/useInitialWindows';
import { useSystemStore } from '@/store/systemStore';

function App() {
  const isBooted = useSystemStore((state) => state.isBooted);

  // isBooted 상태에 따라 SSE 연결을 제어
  useSseClient(sseUrl, handleGuiEvent, { enabled: isBooted });

  useInitialWindows(userName);

  return <RouterProvider router={router} />;
}

export default App;

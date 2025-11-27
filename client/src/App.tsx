import { RouterProvider } from 'react-router-dom';
import router from './router';
import { sseUrl, userName } from './constants/constants';
import { useSseClient } from './hooks/sse/useSseClient';

// GUI 이벤트 핸들러 (상태 관리 로직이 포함될 곳)
import { useInitialWindows } from '@/hooks/windows/useInitialWindows';
import { sseEventDispatcher } from './utils/sse/eventDispatcher';

function App() {
  useSseClient(sseUrl, sseEventDispatcher);
  useInitialWindows(userName);

  return <RouterProvider router={router} />;
}

export default App;

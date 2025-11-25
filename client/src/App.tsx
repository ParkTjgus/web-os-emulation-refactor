import { RouterProvider } from 'react-router-dom';
import router from './router';
import { sseUrl, userName } from './constants/constants';
import { useSseClient } from './hooks/sse/useSseClient';

// GUI 이벤트 핸들러 (상태 관리 로직이 포함될 곳)
import { handleGuiEvent } from '@/utils/sse/handleGuiEvent';
import { useInitialWindows } from '@/hooks/windows/useInitialWindows';

function App() {
  useSseClient(sseUrl, handleGuiEvent);
  useInitialWindows(userName);

  return <RouterProvider router={router} />;
}

export default App;

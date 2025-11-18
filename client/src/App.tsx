import { RouterProvider } from 'react-router-dom';
import router from './router';
import { sseUrl } from './constants/constants';
import { useSseClient } from './hooks/sse/useSseClient';

// GUI 이벤트 핸들러 (상태 관리 로직이 포함될 곳)
// import { handleGuiEvent } from '경로';

function App() {
	// TODO: 윈도우 이벤트 핸들러 (더미) 지우고 위의 import문 연동
	function handleGuiEvent(event: { type: string; data: unknown }) {
		console.log(`[GUI Event] Type: ${event.type}, Data:`, event.data);
	}

	useSseClient(sseUrl, handleGuiEvent);
	return <RouterProvider router={router} />;
}

export default App;

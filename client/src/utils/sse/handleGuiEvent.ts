import { useWindowStore } from '@/store/windowStore';
import { GuiEvent } from '@/types/gui-event';
import { useSessionStore } from '@/store/sessionStore';
import { windowListAPI } from '@/apis/windowApi';

/**
 * SSE에서 받은 GUI 이벤트를 windowStore에 반영한다.
 * 서버가 항상 windows 배열을 내려줌
 */
async function syncWindowsFromServer() {
	try {
		const response = await windowListAPI();
		if (!(response instanceof Response)) {
			console.error('[SSE] windowListAPI 호출 결과가 Response가 아닙니다.', response);
			return;
		}

		const responseData = await response.json().catch((err) => {
			console.error('[SSE] windowListAPI 응답 JSON 파싱 실패', err);
			return null;
		});

		/* 응답 구조: { status, message, timestamp, data: { windows: [...] } } */
		const windows = responseData?.data?.windows;
		if (!Array.isArray(windows)) {
			console.error('[SSE] windowListAPI 응답에 windows가 없습니다.', responseData);
			return;
		}

		useWindowStore.getState().setWindowsFromServer(windows);
	} catch (error) {
		console.error('[SSE] windowListAPI 호출 중 오류', error);
	}
}

export async function handleGuiEvent(event: GuiEvent): Promise<void> {
	const store = useWindowStore.getState();

	switch (event.type) {
		/** SSE 연결 확인 */
		case 'connected': {
			if (event.sessionId) {
				useSessionStore.getState().setSessionId(event.sessionId);
				console.log(`[SSE] connected - session: ${event.sessionId}`);
			}
			break;
		}

		/**
		 * 전체 윈도우 목록 전달
		 * 서버가 항상 windows 배열을 내려줌
		 */
		case 'window_state': {
			if (!event.windows) {
				console.warn('[SSE] window_state 이벤트에 windows가 없어 REST 재조회합니다.');
				await syncWindowsFromServer();
				return;
			}
			store.setWindowsFromServer(event.windows);
			break;
		}

		/**
		 * 모든 윈도우 이벤트는 전체 윈도우 목록 재조회로 통일
		 */
		case 'window_created':
		case 'window_deleted':
		case 'window_updated': {
			await syncWindowsFromServer();
			break;
		}

		default:
			console.warn('[SSE] 알 수 없는 이벤트 타입:', event.type);
	}
}

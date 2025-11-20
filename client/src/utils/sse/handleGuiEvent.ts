import { useWindowStore } from '@/store/windowStore';
import { GuiEvent } from '@/types/gui-event';
import { windowListAPI } from '@/apis/windowApi';
import { userName } from '@/constants/constants';

/**
 * SSE에서 받은 GUI 이벤트를 처리해 windowStore를 업데이트하는 함수
 * - WINDOW_CREATE, WINDOW_CLOSE: 전체 윈도우 목록 재조회 (목록 변경)
 * - WINDOW_UPDATE: 부분 업데이트 (성능 최적화)
 * - SYSTEM_SHUTDOWN: 시스템 종료 이벤트 처리
 * @param event SSE에서 받은 GUI 이벤트
 * @returns void
 * @throws {Error} 윈도우 목록 재조회 실패 시 오류 발생
 */
export async function handleGuiEvent(event: GuiEvent): Promise<void> {
	const store = useWindowStore.getState();

	switch (event.type) {
		/** 전체 윈도우 목록 재조회가 필요한 경우 */
		case 'WINDOW_CREATE':
		case 'WINDOW_CLOSE': {
			try {
				const response = await windowListAPI({ username: userName });

				if (!(response instanceof Response)) {
					console.error('윈도우 목록 재조회 실패:', response);
					return;
				}

				const data = await response.json();

				if (!response.ok || !data?.windows) {
					console.error('윈도우 목록 재조회 실패:', data);
					return;
				}

				store.setWindowsFromServer(data.windows);
			} catch (error) {
				console.error('윈도우 목록 재조회 중 오류 발생:', error);
			}
			break;
		}

		/** 부분 업데이트 */
		case 'WINDOW_UPDATE': {
			if (!event.data.windowId) {
				console.error('WINDOW_UPDATE 이벤트에 windowId가 없습니다.', event.data);
				return;
			}

			store.updateWindowFromServer({
				windowId: event.data.windowId,
				x: event.data.x,
				y: event.data.y,
				width: event.data.width,
				height: event.data.height,
				zIndex: event.data.zIndex,
			});
			break;
		}

		/** 기타 시스템 이벤트 */
		case 'SYSTEM_SHUTDOWN': {
			const { username, timestamp } = event.data;
			console.log(`[${timestamp}] ${username}님이 시스템을 종료했습니다.`);
			break;
		}

		default:
			console.warn('알 수 없는 GUI 이벤트:', event.type);
	}
}

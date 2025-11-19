import { useWindowStore } from '@/store/windowStore';
import { GuiEvent } from '@/types/gui-event';
import { windowListAPI } from '@/apis/windowApi';
import { userName } from '@/constants/constants';

/**
 * SSE에서 받은 GUI 이벤트를 처리해 windowStore를 업데이트하는 함수
 * 서버 이벤트가 발생하면 서버의 최신 전체 윈도우 목록을 재조회하여 동기화
 * @param event SSE에서 받은 GUI 이벤트
 */
export async function handleGuiEvent(event: GuiEvent): Promise<void> {
	const { setWindowsFromServer } = useWindowStore.getState();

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

		setWindowsFromServer(data.windows);

		switch (event.type) {
			case 'WINDOW_CREATE':
				console.log('윈도우 생성 이벤트 처리 완료');
				break;
			case 'WINDOW_UPDATE': {
				const { updateWindowFromServer } = useWindowStore.getState();
				updateWindowFromServer({
					windowId: event.data.windowId!,
					x: event.data.x,
					y: event.data.y,
					width: event.data.width,
					height: event.data.height,
					zIndex: event.data.zIndex,
				});
				break;
			}
			case 'WINDOW_CLOSE':
				console.log('윈도우 닫기 이벤트 처리 완료');
				break;
			case 'SYSTEM_SHUTDOWN': {
				const { username, timestamp } = event.data;
				console.log(`[${timestamp}] ${username}님이 시스템을 종료했습니다.`);
				break;
			}
			default:
				console.warn('알 수 없는 GUI 이벤트 타입', event.type);
		}
	} catch (error) {
		console.error('윈도우 목록 재조회 중 오류 발생:', error);
	}
}

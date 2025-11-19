import { ComponentType } from 'react';
import { useWindowStore } from '@/store/windowStore';
import { WindowApplication } from '@/types/window';
import { TerminalApp } from '@/components/terminal/TerminalApp';
import { GuiEvent } from '@/types/gui-event';
import { isValidCreateData, isPositionUpdate, isSizeUpdate, isZIndexUpdate } from './guiEventPredicates';

/**
 * appName 기반으로 React Component를 동적으로 생성하여 반환하는 함수
 * @param appName 애플리케이션 식별자
 * @returns 해당하는 React Component
 */
const getContentComponent = (appName: string): ComponentType<WindowApplication> => {
	const appNameLowerCase = appName.toLowerCase();
	const componentMap: Record<string, ComponentType<WindowApplication>> = {
		terminal: TerminalApp,
	};

	return componentMap[appNameLowerCase] || TerminalApp;
};

/**
 * SSE에서 받은 GUI 이벤트를 처리해 windowStore를 업데이트하는 함수
 * @param event SSE에서 받은 GUI 이벤트
 */
export function handleGuiEvent(event: GuiEvent): void {
	const { createWindow, closeWindow, focusWindow, moveWindow, resizeWindow } = useWindowStore.getState();

	switch (event.type) {
		case 'WINDOW_CREATE': {
			const data = event.data;
			if (!isValidCreateData(data)) {
				console.error('WINDOW_CREATE 이벤트 데이터 부족', event.data);
				return;
			}

			const { windowId, title, appName, x, y, width, height, zIndex } = data;
			const contentComponent = getContentComponent(appName);

			createWindow(windowId, title, x, y, contentComponent, width, height, zIndex);
			break;
		}

		case 'WINDOW_UPDATE': {
			const data = event.data;
			if (!data.windowId) {
				console.error('WINDOW_UPDATE 이벤트 데이터 부족', event.data);
				return;
			}

			if (isPositionUpdate(data)) {
				moveWindow(data.windowId, data.x, data.y);
			}
			if (isSizeUpdate(data)) {
				resizeWindow(data.windowId, data.width, data.height);
			}
			if (isZIndexUpdate(data)) {
				focusWindow(data.windowId);
			}
			break;
		}

		case 'WINDOW_CLOSE': {
			const { windowId } = event.data;

			if (!windowId) {
				console.error('WINDOW_CLOSE 이벤트 데이터 부족', event.data);
				return;
			}

			closeWindow(windowId);
			break;
		}

		case 'SYSTEM_SHUTDOWN': {
			const { username, timestamp } = event.data;
			console.log(`[${timestamp}] ${username}님이 시스템을 종료했습니다.`);

			const { windows } = useWindowStore.getState();
			windows.forEach((window) => closeWindow(window.id));
			break;
		}

		default: {
			console.warn('알 수 없는 GUI 이벤트 타입', event.type);
			break;
		}
	}
}

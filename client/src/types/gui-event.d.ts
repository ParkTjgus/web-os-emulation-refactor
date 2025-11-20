export interface GuiEvent {
	status?: number; // window 이벤트에만 있음
	type:
		| 'connected'
		| 'window_state'
		| 'window_created'
		| 'window_updated'
		| 'window_deleted'
		| 'SYSTEM_SHUTDOWN'
		| string;
	message?: string;
	sessionId?: string; // connected 이벤트에만 있음
	timeStamp?: string;
	username?: string;
	// window_created
	userId?: string;
	openedWindowId?: string;
	// window_updated
	window?: {
		id: string;
		type: string;
		position: { x: number; y: number };
		size: { width: number; height: number };
		zIndex: number;
		isMinimized: boolean;
		isMaximized: boolean;
		isFocused: boolean;
		title?: string;
	};
	updatedWindowId?: string;
	// window_deleted
	deletedWindowId?: string;
	// window_state
	windows?: WindowState[];
	// 기존 data 필드 (하위 호환성)
	data?: {
		windowId?: string;
		title?: string;
		appName?: string;
		x?: number;
		y?: number;
		width?: number;
		height?: number;
		zIndex?: number;
		username?: string;
		timestamp?: number;
	};
}

export interface WindowCreateData {
	windowId: string;
	title: string;
	appName: string;
	x: number;
	y: number;
	width: number;
	height: number;
	zIndex: number;
}

export interface PositionUpdateData {
	windowId: string;
	x: number;
	y: number;
}

export interface SizeUpdateData {
	windowId: string;
	width: number;
	height: number;
}

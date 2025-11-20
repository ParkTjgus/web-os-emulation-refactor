export interface GuiEvent {
	status: number;
	type: 'WINDOW_CREATE' | 'WINDOW_UPDATE' | 'WINDOW_CLOSE' | 'SYSTEM_SHUTDOWN';
	data: {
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

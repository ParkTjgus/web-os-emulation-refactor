export interface Window {
	id: number;
	x: number;
	y: number;
	width: number;
	height: number;
	title: string;
	content: React.ReactNode;
	zIndex: number;
}

export interface WindowApplication {
	width?: number;
	height?: number;
	windowId?: number | undefined;
}

export interface WindowStore {
	windows: Window[];
	nextWindowId: number;
	maxZIndex: number;

	createWindow: (
		title: string,
		x: number,
		y: number,
		content: React.ReactNode,
		width: number,
		height: number,
	) => number;
	closeWindow: (id: number | undefined) => void;
	focusWindow: (id: number | undefined) => void;
	moveWindow: (id: number | undefined, x: number, y: number) => void;
}

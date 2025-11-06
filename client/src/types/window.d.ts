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

export interface WindowStore {
	windows: Record<number, Window>;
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
	closeWindow: (id: number) => void;
	focusWindow: (id: number) => void;
	moveWindow: (id: number, x: number, y: number) => void;
}

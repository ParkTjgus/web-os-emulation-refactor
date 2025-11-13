import { ComponentType } from 'react';

export interface WindowApplication {
	width: number;
	height: number;
	windowId: number | undefined;
}

export interface Window {
	id: number;
	x: number;
	y: number;
	width: number;
	height: number;
	title: string;
	content: ComponentType<WindowApplication>;
	zIndex: number;
}

export interface WindowCardProps {
	window: Pick<Window, 'id' | 'title'>;
}

export interface WindowStore {
	windows: Window[];
	nextWindowId: number;
	maxZIndex: number;

	createWindow: (
		title: string,
		x: number,
		y: number,
		content: ComponentType<WindowApplication>,
		width: number,
		height: number,
	) => number;
	closeWindow: (id: number | undefined) => void;
	focusWindow: (id: number | undefined) => void;
	moveWindow: (id: number | undefined, x: number, y: number) => void;
}

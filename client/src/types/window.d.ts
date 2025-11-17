import { ComponentType } from 'react';

export interface WindowApplication {
	width: number;
	height: number;
	windowId: number | undefined;
}

export interface WindowProps {
	id: number;
	title: string;
	x: number;
	y: number;
	width: number;
	height: number;
	zIndex: number;
	isMinimized: boolean;
	isMaximized: boolean;
	isActive: boolean;
	children: ReactNode;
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
	isMinimized: boolean;
	isMaximized: boolean;
	previousState?: {
		x: number;
		y: number;
		width: number;
		height: number;
	};
}

export interface WindowCardProps {
	window: Pick<Window, 'id' | 'title' | 'isMinimized'>;
}

export interface WindowStore {
	windows: Window[];
	nextWindowId: number;
	maxZIndex: number;
	activeWindowId: number | null;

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
	resizeWindow: (id: number, width: number, height: number) => void;
	minimizeWindow: (id: number) => void;
	maximizeWindow: (id: number) => void;
	restoreWindow: (id: number) => void;
}

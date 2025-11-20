import { Window, WindowStore } from '@/types/window';
import { create } from 'zustand';

export const useWindowStore = create<WindowStore>((set, get) => ({
	windows: [],
	maxZIndex: 0,
	activeWindowId: null,

	createWindow: (windowId, title, x, y, content, width, height, zIndex) => {
		const state = get();

		if (state.windows.some((w) => w.id === windowId)) {
			console.error('윈도우가 이미 존재합니다.', windowId);
			return windowId;
		}

		const newWindow: Window = {
			id: windowId,
			title,
			x,
			y,
			width,
			height,
			zIndex,
			content,
			isMinimized: false,
			isMaximized: false,
		};

		set((state) => ({
			windows: [...state.windows, newWindow],
			maxZIndex: Math.max(state.maxZIndex + 1, zIndex),
			activeWindowId: windowId,
		}));

		return windowId;
	},

	closeWindow: (id) => {
		set((state) => {
			const newWindows = state.windows.filter((w) => w.id !== id);
			let newActiveId: string | null = state.activeWindowId;

			if (state.activeWindowId === id) {
				newActiveId = newWindows.length > 0 ? newWindows[newWindows.length - 1].id : null;
			}

			return {
				windows: newWindows,
				activeWindowId: newActiveId,
			};
		});
	},

	focusWindow: (id) =>
		set((state) => {
			const zIndex = state.maxZIndex + 1;
			return {
				windows: state.windows.map((w) => (w.id === id ? { ...w, zIndex } : w)),
				maxZIndex: zIndex,
				activeWindowId: id,
			};
		}),

	moveWindow: (id, x, y) =>
		set((state) => ({
			windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
		})),

	resizeWindow: (id, width, height) =>
		set((state) => ({
			windows: state.windows.map((w) => (w.id === id ? { ...w, width, height } : w)),
		})),

	minimizeWindow: (id) => {
		set((state) => ({
			windows: state.windows.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)),
			activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
		}));
	},

	maximizeWindow: (id) => {
		set((state) => ({
			windows: state.windows.map((w) => {
				if (w.id === id) {
					if (w.isMaximized) {
						// Restore to previous state
						return {
							...w,
							isMaximized: false,
							x: w.previousState?.x ?? w.x,
							y: w.previousState?.y ?? w.y,
							width: w.previousState?.width ?? w.width,
							height: w.previousState?.height ?? w.height,
							previousState: undefined,
						};
					} else {
						// Maximize
						return {
							...w,
							isMaximized: true,
							previousState: {
								x: w.x,
								y: w.y,
								width: w.width,
								height: w.height,
							},
							x: 0,
							y: 0,
							width: window.innerWidth,
							height: window.innerHeight - 48, // Account for taskbar
						};
					}
				}
				return w;
			}),
		}));
	},

	restoreWindow: (id) => {
		set((state) => ({
			windows: state.windows.map((w) =>
				w.id === id
					? {
							...w,
							isMinimized: false,
							isMaximized: false,
							x: w.previousState?.x ?? w.x,
							y: w.previousState?.y ?? w.y,
							width: w.previousState?.width ?? w.width,
							height: w.previousState?.height ?? w.height,
							previousState: undefined,
						}
					: w,
			),
		}));
		get().focusWindow(id);
	},
}));

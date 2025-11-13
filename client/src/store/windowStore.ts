import { Window, WindowStore } from '@/types/window';
import { create } from 'zustand';

export const useWindowStore = create<WindowStore>((set, get) => ({
	windows: [],
	nextWindowId: 1,
	maxZIndex: 0,
	activeWindowId: null,

	createWindow: (title, x, y, content, width, height) => {
		const id = get().nextWindowId;
		const zIndex = get().maxZIndex + 1;

		const newWindow: Window = {
			id,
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
			nextWindowId: state.nextWindowId + 1,
			maxZIndex: zIndex,
			activeWindowId: id,
		}));

		return id;
	},

	closeWindow: (id) => {
		set((state) => {
			const newWindows = state.windows.filter((w) => w.id !== id);
			const newActiveId =
				state.activeWindowId === id // 현재 활성화된 창(activeWindowId)이 삭제하려는 창(id)과 같은지 확인합니다.
					? newWindows.length > 0 // 새로운 활성 창을 정해야 합니다.
						? newWindows[newWindows.length - 1].id // 아직 남아 있는 창이 있다면 → 마지막 창(newWindows[newWindows.length - 1].id)을 새로 활성화
						: null // 없다면 → null (활성 창 없음)
					: state.activeWindowId; // 삭제된 창이 활성 창이 아니므로, 기존 활성 창을 그대로 유지합니다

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

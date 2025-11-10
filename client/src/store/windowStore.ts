import { Window, WindowStore } from '@/types/window';
import { create } from 'zustand';

export const useWindowStore = create<WindowStore>((set, get) => ({
	// 초기 상태!
	windows: [], // 화면에 모든 창을 저장하는 객체
	nextWindowId: 1, // 다음에 생성될 창의 고유 ID (바로 할당 및 자동 증가)
	maxZIndex: 0, // 현재까지 사용된 최대 zIndex 값 (자동 증가 후 할당)

	createWindow: (title, x, y, content, width, height) => {
		const id = get().nextWindowId;
		const zIndex = get().maxZIndex + 1;

		const newWindow: Window = {
			id,
			title,
			x,
			y,
			content,
			width,
			height,
			zIndex,
		};

		set((state) => ({
			windows: [...state.windows, newWindow],
			nextWindowId: state.nextWindowId + 1,
			maxZIndex: zIndex,
		}));

		console.log('Created window:', newWindow);
		console.log(get().windows);

		return id;
	},

	closeWindow: (id) => {
		set((state) => {
			const remainingWindows = state.windows.filter((window) => window.id !== id);
			return { windows: remainingWindows };
		});
	},

	focusWindow: (id) => {
		set((state) => {
			const window = state.windows.find((w) => w.id === id);
			if (!window) return state;

			const newMaxZIndex = state.maxZIndex + 1;

			return {
				windows: state.windows.map((w) => (w.id === id ? { ...w, zIndex: newMaxZIndex } : w)),
				maxZIndex: newMaxZIndex,
			};
		});
	},

	moveWindow: (id, x, y) => {
		set((state) => {
			return {
				windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
			};
		});
	},
}));

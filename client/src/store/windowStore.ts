import { Window, WindowStore } from '@/types/window';
import { create } from 'zustand';
import { getContentComponent } from '@/utils/windows/getContentComponent';
import { WindowListResponse, WindowUpdateData } from '@/types/response';

export const useWindowStore = create<WindowStore>((set, get) => ({
  windows: [],
  maxZIndex: 0,
  activeWindowId: null,

  /**
   * 서버에서 윈도우 목록을 로드하여 FE store를 완전히 동기화
   * 초기 로딩 및 SSE 이벤트 후 전체 목록 재조회 시 사용
   */
  setWindowsFromServer: (serverWindows: WindowListResponse['data']['windows']) => {
    if (!Array.isArray(serverWindows)) {
      console.error('서버 윈도우 데이터가 배열이 아닙니다.', serverWindows);

      return;
    }

    const loadedWindows: Window[] = [];
    let maxZ = 0;
    let activeId: string | null = null;

    serverWindows.forEach((serverWindow) => {
      const { id, type, position, size, zIndex, isMinimized, isMaximized, isFocused, content } = serverWindow;

      const windowId = String(id);
      const windowTitle = typeof content === 'string' && content.length > 0 ? content : String(type);

      const contentComponent = getContentComponent(String(type));
      maxZ = Math.max(maxZ, Number(zIndex ?? 0));

      if (isFocused) {
        activeId = windowId;
      }

      loadedWindows.push({
        id: windowId,
        title: windowTitle,
        x: position.x,
        y: position.y,
        width: size.width,
        height: size.height,
        zIndex: zIndex ?? 0,
        content: contentComponent,
        isMinimized: Boolean(isMinimized),
        isMaximized: Boolean(isMaximized),
      });
    });

    set({
      windows: loadedWindows,
      maxZIndex: maxZ,
      activeWindowId: activeId,
    });
  },

  updateWindowFromServer: (data: WindowUpdateData) => {
    const { windowId, ...patch } = data;

    set((state) => ({
      windows: state.windows.map((w) => {
        if (w.id !== windowId) {
          return w;
        }

        return {
          ...w,

          ...Object.fromEntries(Object.entries(patch).filter(([_, value]) => value !== undefined)),
        };
      }),

      /* zIndex 또는 focus 같은 UI 이슈 처리 */
      maxZIndex: patch.zIndex !== undefined ? Math.max(state.maxZIndex, patch.zIndex) : state.maxZIndex,
      activeWindowId: patch.zIndex !== undefined ? windowId : state.activeWindowId,
    }));
  },

  /**
   * ===== UI 전용 기능 =====
   * UI 상호작용 시 로컬 상태만 업데이트 (서버 API 호출 전 즉시 반영용)
   * 실제 서버 동기화는 SSE 이벤트를 통해 setWindowsFromServer로 처리됨
   */

  /**
   * 윈도우 생성 (UI 전용 - 로컬 상태만 업데이트)
   * 서버 API 호출 전 UI 즉시 반영용으로 사용
   */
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

  /**
   * 윈도우 닫기 (UI 전용 - 로컬 상태만 업데이트)
   * 서버 API 호출 전 UI 즉시 반영용으로 사용
   */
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

  /**
   * 윈도우 포커스 (UI 전용)
   * 포커스 시 zIndex를 최대값 + 1로 업데이트하여 최상단에 표시
   */
  focusWindow: (id) =>
    set((state) => {
      const targetWindow = state.windows.find((w) => w.id === id);

      if (!targetWindow) {
        return state;
      }

      const newZIndex = state.maxZIndex + 1;

      return {
        windows: state.windows.map((w) => (w.id === id ? { ...w, zIndex: newZIndex } : w)),
        maxZIndex: newZIndex,
        activeWindowId: id,
      };
    }),

  /**
   * 윈도우 이동 (UI 전용)
   */
  moveWindow: (id, x, y) =>
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
    })),

  /**
   * 윈도우 리사이즈 (UI 전용)
   */
  resizeWindow: (id, width, height) =>
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, width, height } : w)),
    })),

  /**
   * 윈도우 최소화 (UI 전용)
   */
  minimizeWindow: (id) =>
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)),
      activeWindowId: state.activeWindowId === id ? null : state.activeWindowId,
    })),

  /**
   * 윈도우 최대화 (UI 전용)
   */
  maximizeWindow: (id) =>
    set((state) => ({
      windows: state.windows.map((w) => {
        if (w.id !== id) {
          return w;
        }

        if (w.isMaximized) {
          return {
            ...w,
            isMaximized: false,
            x: w.previousState?.x ?? w.x,
            y: w.previousState?.y ?? w.y,
            width: w.previousState?.width ?? w.width,
            height: w.previousState?.height ?? w.height,
            previousState: undefined,
          };
        }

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
          height: window.innerHeight - 48,
        };
      }),
    })),

  /**
   * 윈도우 복원 (UI 전용)
   */
  restoreWindow: (id) => {
    set((state) => {
      const targetWindow = state.windows.find((w) => w.id === id);

      if (!targetWindow) {
        return state;
      }

      const newZIndex = state.maxZIndex + 1;

      return {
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
                zIndex: newZIndex, // focusWindow 로직 통합
              }
            : w,
        ),
        maxZIndex: newZIndex,
        activeWindowId: id,
      };
    });
  },
}));

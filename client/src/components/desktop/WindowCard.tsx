import { WindowCardProps } from '@/types/window';
import { getWindowIcon } from '@/utils/getWindowIcon';
import { useWindowHandlers } from '@/hooks/windows/useWindowHandlers';
import { useWindowStore } from '@/store/windowStore';
import { windowUpdateAPI } from '@/apis/windowApi';
import { useFetch } from '@/hooks/common/useFetch';
import { userName } from '@/constants/constants';
import { useSessionStore } from '@/store/sessionStore';
import { WindowUpdateResponse } from '@/types/response';

const WindowCard = ({ window }: WindowCardProps) => {
  const WindowIcon = getWindowIcon(window.title);
  const sessionId = useSessionStore((state) => state.sessionId);

  const { execute: executeWindowUpdate } = useFetch<
    WindowUpdateResponse,
    {
      username: string;
      windowId: string;
      sessionId?: string;
      zIndex?: number;
    }
  >();

  const { handleClose, handleRestore } = useWindowHandlers({
    id: window.id,
  });

  const handleToggleMinimize = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (window.isMinimized) {
      void handleRestore();
    } else {
      const { focusWindow } = useWindowStore.getState();
      focusWindow(window.id);

      const currentWindow = useWindowStore.getState().windows.find((w) => w.id === window.id);

      if (currentWindow) {
        try {
          await executeWindowUpdate(windowUpdateAPI, {
            username: userName,
            windowId: window.id,
            sessionId,
            zIndex: currentWindow.zIndex,
          });
        } catch (error) {
          console.error('윈도우 zIndex 업데이트 실패:', error);
        }
      }
    }
  };

  const handleCloseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    void handleClose(e);
  };

  return (
    <div
      key={window.id}
      className="flex items-center gap-2 font-bold text-white hover:bg-zinc-700 p-2 rounded cursor-pointer"
      onClick={handleToggleMinimize}
    >
      <div>{WindowIcon && <WindowIcon size={20} />}</div>
      <div>{window.title}</div>
      <button type="button" className="rounded px-2 hover:bg-blue-400" onClick={handleCloseClick}>
        X
      </button>
    </div>
  );
};

export default WindowCard;

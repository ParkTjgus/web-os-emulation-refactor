import { useState } from 'react';
import { FileText, Folder, Terminal } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Icon } from '@/components/commonComponents/Icon';
import { IconData } from '@/types/desktop';
import { WindowManager } from '@/components/windowManager/WindowManager';
import { userName } from '@/constants/constants';
import { windowOpenAPI } from '@/apis/windowApi';
import { useFetch } from '@/hooks/common/useFetch';
import type { windowDto, WindowOpenResponse } from '@/types/response';

const INITIAL_ICONS: IconData[] = [
  { id: '1', name: 'Terminal', icon: Terminal, x: 20, y: 20 },
  { id: '2', name: 'Notepad', icon: FileText, x: 20, y: 120 },
  { id: '3', name: 'Documents', icon: Folder, x: 20, y: 220 },
];

export function Desktop() {
  const [icons] = useState<IconData[]>(INITIAL_ICONS);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const { execute: executeWindowOpen } = useFetch<WindowOpenResponse, { username: string; windows: windowDto[] }>();
  const [isOpeningWindow, setIsOpeningWindow] = useState(false);

  const handleDesktopClick = () => {
    setSelectedIcon(null);
  };

  const handleIconSelect = (id: string) => {
    setSelectedIcon(id);
  };

  const openServerWindow = async (iconType: string) => {
    if (isOpeningWindow) {
      return;
    }

    const windowTypeMap: Record<string, windowDto['type'] | undefined> = {
      Terminal: 'terminal',
      Notepad: 'notepad',
      Settings: 'settings',
    };

    const normalizedType = windowTypeMap[iconType];

    if (!normalizedType) {
      console.warn(`지원되지 않는 아이콘 타입입니다: ${iconType}`);

      return;
    }

    setIsOpeningWindow(true);

    try {
      const windowId = uuidv4();
      const position = {
        x: 100 + Math.random() * 120,
        y: 40 + Math.random() * 120,
      };

      const payload: windowDto = {
        id: windowId,
        type: normalizedType,
        position,
        size: { width: 800, height: 600 },
        // zIndex는 서버에서 할당
        isMinimized: false,
        isMaximized: false,
        isFocused: true,
        content: iconType,
      };

      const { data, error } = await executeWindowOpen(windowOpenAPI, {
        username: userName,
        windows: [payload],
      });

      if (error || !data) {
        console.error('윈도우 생성 실패:', error ?? 'unknown error');

        return;
      }

      // 응답 구조: { status, message, timestamp, data: { status, openedWindowId, ... } }
      const responseData =
        (
          data as { data?: { status: number | string; openedWindowId?: string; message?: string } } & {
            status?: number | string;
            openedWindowId?: string;
            message?: string;
          }
        ).data || data;
      const responseStatus =
        typeof responseData.status === 'number' ? responseData.status : parseInt(String(responseData.status), 10);

      // status가 200이 아니거나 openedWindowId가 없으면 에러 처리
      if (responseStatus !== 200 || !responseData.openedWindowId) {
        console.error('윈도우 생성 실패:', responseData.message ?? 'unknown error');

        return;
      }

      console.info(`[Desktop] 윈도우 생성 요청 완료: ${responseData.openedWindowId}`);
    } catch (error) {
      console.error('윈도우 생성 중 오류 발생:', error);
    } finally {
      setIsOpeningWindow(false);
    }
  };

  const handleIconDoubleClick = (iconType: string) => {
    void openServerWindow(iconType);
  };

  return (
    <div
      className="relative w-full bg-linear-to-br from-gray-900 via-zinc-900 to-black overflow-hidden"
      style={{ height: 'calc(100vh - 48px)' }}
      onClick={handleDesktopClick}
    >
      {/* Desktop Icons */}
      {icons.map((icon) => (
        <Icon
          key={icon.id}
          id={icon.id}
          name={icon.name}
          icon={icon.icon}
          x={icon.x}
          y={icon.y}
          isSelected={selectedIcon === icon.id}
          onSelect={handleIconSelect}
          onDoubleClick={() => handleIconDoubleClick(icon.name)}
        />
      ))}

      {/* 모든 창 렌더링 */}
      <WindowManager />
    </div>
  );
}

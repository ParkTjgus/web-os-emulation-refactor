import type { Terminal as XTerm } from '@xterm/xterm';
import { windowCloseAPI, windowListAPI, windowOpenAPI } from '@/apis/windowApi';
import { ExecuteFn } from '@/types/fetch';
import { handleApiResult } from '@utils/handle/handleApi';
import { formatWindowList } from '@/utils/formatFunctions';
import { UseFetchResult } from '@/types/fetch';
import type { WindowCloseResponse, WindowListResponse, WindowOpenResponse } from '@/types/response';
import { v4 as uuidv4 } from 'uuid';
import { userName } from '@/constants/constants';
import { useWindowStore } from '@/store/windowStore';
import { maxZIndexObj } from '@/constants/constants';

/**
 * window open 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 */
export const handleWindowOpenCommand = async (
  execute: ExecuteFn,
  term: XTerm | undefined,
  args: string[],
): Promise<void> => {
  try {
    const username = userName;
    const type = args[0] as 'terminal' | 'notepad' | 'settings';

    if (!username || !type) {
      term?.writeln(`\x1b[1;31mUsage: window_open <username> <terminal|notepad|settings>\x1b[0m`);

      return;
    }

    const maxZIndex = maxZIndexObj.zIndex++;
    useWindowStore.setState({ maxZIndex });

    const params = {
      username,
      windows: [
        {
          id: uuidv4(), // 임시 ID(서버에서 할당해도 됨)
          type,
          position: { x: 100, y: 100 },
          size: { width: 800, height: 600 },
          zIndex: maxZIndex + 1,
          isMinimized: false,
          isMaximized: false,
          isFocused: true, // 새로 열리는 윈도우는 포커스
        },
      ],
    };

    const result = (await execute(windowOpenAPI, params)) as UseFetchResult<WindowOpenResponse> | undefined;
    const status = handleApiResult(result, term, 'Failed to open window at server');

    if (!status) {
      return;
    }

    term?.writeln(`\x1b[1;38;2;96;165;250m${status.openedWindowId}번 윈도우가 열렸습니다.\x1b[0m`);
  } catch (error) {
    term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
  }
};

/**
 * window list 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 */
export const handleWindowListCommand = async (execute: ExecuteFn, term: XTerm | undefined): Promise<void> => {
  try {
    const result = (await execute(windowListAPI)) as UseFetchResult<WindowListResponse> | undefined;
    const apiResult = handleApiResult(result, term, 'Failed to fetch window list');

    if (!apiResult) {
      return;
    }

    const formattedLines = formatWindowList(apiResult);
    formattedLines.forEach((line) => {
      term?.writeln(line);
    });
  } catch (error) {
    term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
  }
};

/**
 * window close 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 */
export const handleWindowCloseCommand = async (
  execute: ExecuteFn,
  term: XTerm | undefined,
  windowId: string,
  username: string,
): Promise<void> => {
  try {
    const result = (await execute(windowCloseAPI, { windowId, username })) as
      | UseFetchResult<WindowCloseResponse>
      | undefined;
    const status = handleApiResult(result, term, 'Failed to close window at server');

    if (!status) {
      return;
    }

    term?.writeln(`\x1b[1;38;2;96;165;250m${status.deletedWindowId}번 윈도우를 닫습니다.\x1b[0m`);
  } catch (error) {
    term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
  }
};

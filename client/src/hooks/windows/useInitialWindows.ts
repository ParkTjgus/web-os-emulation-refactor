import { useEffect } from 'react';
import { useFetch } from '@/hooks/common/useFetch';
import { WindowListResponse } from '@/types/response';
import { windowListAPI } from '@/apis/windowApi';
import { useWindowStore } from '@/store/windowStore';

/**
 * 앱 초기 로딩 시 서버에서 윈도우 목록을 가져와 store에 설정하는 훅
 * @param username 사용자 이름
 * @param options.enabled 훅의 활성화 여부
 * @returns void
 * @example
 * useInitialWindows('john', { enabled: true });
 */
export const useInitialWindows = (username: string, options: { enabled: boolean }) => {
  const { execute } = useFetch<WindowListResponse, { username: string }>();
  const setWindowsFromServer = useWindowStore((state) => state.setWindowsFromServer);

  useEffect(() => {
    if (!options.enabled) {
      return;
    }

    const loadWindows = async () => {
      const { data, error } = await execute(windowListAPI, { username });

      if (error || !data) {
        console.error('윈도우 로딩 실패:', error);

        return;
      }

      // 응답 구조: { status, message, timestamp, data: { windows: [...] } }
      const responseData = data as { data?: WindowListResponse } & WindowListResponse;
      const windows = responseData?.data?.windows;

      if (!Array.isArray(windows)) {
        console.error('윈도우 로딩 실패: windows 배열이 없습니다.', data);
        setWindowsFromServer([]);

        return;
      }

      setWindowsFromServer(windows);
    };

    void loadWindows();
  }, [username, execute, setWindowsFromServer, options.enabled]);
};

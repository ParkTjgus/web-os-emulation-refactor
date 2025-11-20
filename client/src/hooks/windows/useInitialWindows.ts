import { useEffect } from 'react';
import { useFetch } from '@/hooks/common/useFetch';
import { WindowListResponse } from '@/types/response';
import { windowListAPI } from '@/apis/windowApi';
import { useWindowStore } from '@/store/windowStore';

/**
 * 앱 초기 로딩 시 서버에서 윈도우 목록을 가져와 store에 설정하는 훅
 * @param username 사용자 이름
 * @returns void
 * @example
 * useInitialWindows('john');
 */
export const useInitialWindows = (username: string) => {
	const { execute } = useFetch<WindowListResponse, { username: string }>();
	const setWindowsFromServer = useWindowStore((state) => state.setWindowsFromServer);

	useEffect(() => {
		const loadWindows = async () => {
			const { data, error } = await execute(windowListAPI, { username });

			if (error || !data) {
				console.error('윈도우 로딩 실패:', error);
				return;
			}

			if (!Array.isArray(data?.windows)) {
				setWindowsFromServer([]);
				return;
			}
			setWindowsFromServer(data.windows);
		};

		loadWindows();
	}, [username, setWindowsFromServer]);
};

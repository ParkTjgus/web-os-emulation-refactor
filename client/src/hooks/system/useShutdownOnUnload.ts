import { useEffect, useRef } from 'react';
import { API_BASE_URL, userName } from '@/constants/constants';

export function useShutdownOnUnload() {
  const firedRef = useRef(false);

  useEffect(() => {
    const fireOnce = () => {
      if (firedRef.current) {
        return;
      }

      firedRef.current = true;

      const url = `${API_BASE_URL}/system/shutdown`;
      const payload = JSON.stringify({ username: userName });
      const blob = new Blob([payload], { type: 'application/json' });

      // 1) sendBeacon 시도 (권장 방법)
      const success = navigator.sendBeacon(url, blob);

      if (!success) {
        // 2) sendBeacon 실패 시 keepalive fetch로 폴백
        fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: payload,
          keepalive: true,
        }).catch((error) => {
          console.error('자동 shutdown 실패:', error);
        });
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        fireOnce();
      }
    };

    const onPageHide = () => fireOnce();
    const onBeforeUnload = () => fireOnce();

    document.addEventListener('visibilitychange', onVisibility, { capture: true });
    window.addEventListener('pagehide', onPageHide, { capture: true });
    window.addEventListener('beforeunload', onBeforeUnload, { capture: true });

    return () => {
      document.removeEventListener('visibilitychange', onVisibility, { capture: true });
      window.removeEventListener('pagehide', onPageHide, { capture: true });
      window.removeEventListener('beforeunload', onBeforeUnload, { capture: true });
    };
  }, []);
}

import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Desktop } from '@/components/desktop/Desktop';
import { DesktopBar } from '@/components/desktop/DesktopBar';
import ScreenInitial from '@/components/screen-initial/ScreenInitial';
import { bootSystemAPI, getSystemStatusAPI } from '@/apis/api';
import { useFetch } from '@/hooks/common/useFetch';
import { SystemCommandResponse, SystemStatusResponse } from '@/types/response';
import { useSystemStore } from '@/store/systemStore';
import { useShutdownOnUnload } from '@/hooks/system/useShutdownOnUnload';

const MainPage = () => {
  // 페이지 닫을 때 자동 shutdown
  useShutdownOnUnload();

  // 부팅 상태 관리
  const [isBooting, startBooting] = useTransition();
  const [isCheckingStatus, setIsCheckingStatus] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const didCheckStatus = useRef(false);

  // 전역 상태에서 isBooted 읽기 및 설정
  const isBooted = useSystemStore((state) => state.isBooted);
  const setIsBooted = useSystemStore((state) => state.setIsBooted);

  // API 호출 훅
  const { execute: executeBootSystem } = useFetch<SystemCommandResponse>();
  const { execute: executeGetSystemStatus } = useFetch<SystemStatusResponse>();

  // 초기 마운트 시 부팅 상태 확인
  useEffect(() => {
    if (didCheckStatus.current) {
      return;
    }

    didCheckStatus.current = true;
    const checkBootStatus = async () => {
      try {
        const { data, error } = await executeGetSystemStatus(getSystemStatusAPI);

        if (error) {
          console.error('상태 확인 실패:', error);
        } else if (data?.isBooted) {
          setIsBooted(true);
        }
      } catch (err) {
        console.error('상태 확인 중 오류:', err);
      } finally {
        setIsCheckingStatus(false);
      }
    };

    void checkBootStatus();
  }, [executeGetSystemStatus, setIsBooted]);

  // 부팅 버튼 클릭 핸들러
  const handleBoot = useCallback(() => {
    startBooting(async () => {
      setError(null);

      try {
        const { data, error } = await executeBootSystem(bootSystemAPI);

        if (error) {
          throw new Error(error.message || '부팅에 실패했습니다.');
        }

        if (!data || data.status !== 200) {
          throw new Error('부팅에 실패했습니다.');
        }

        setIsBooted(true);
      } catch (e) {
        const message = e instanceof Error ? e.message : '알 수 없는 오류가 발생했습니다.';
        setError(message);
        console.error('부팅 실패:', e);
      }
    });
  }, [executeBootSystem, setIsBooted]);

  // 상태 확인 중 → 로딩 화면
  if (isCheckingStatus) {
    return <ScreenInitial isBooting={true} onClickBootButton={() => {}} />;
  }

  // 부팅 완료 → 데스크톱
  if (isBooted) {
    return (
      <>
        <Desktop />
        <DesktopBar />
      </>
    );
  }

  // 부팅 전 → 부팅 버튼
  return <ScreenInitial isBooting={isBooting} error={error} onClickBootButton={handleBoot} />;
};

export default MainPage;

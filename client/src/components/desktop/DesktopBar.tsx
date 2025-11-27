import { useEffect, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import WindowCard from './WindowCard';
import { useWindowStore } from '@/store/windowStore';
import { useSystemStore } from '@/store/systemStore';
import SystemMenu from '@/components/system/SystemMenu';
import { shutdownSystemAPI, restartSystemAPI } from '@/apis/api';
import { useFetch } from '@/hooks/common/useFetch';
import { SystemCommandResponse } from '@/types/response';
import { userName } from '@/constants/constants';

export function DesktopBar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showSystemMenu, setShowSystemMenu] = useState(false);
  const windows = useWindowStore((state) => state.windows);
  const setIsBooted = useSystemStore((state) => state.setIsBooted);
  const { execute: executeShutdown } = useFetch<SystemCommandResponse, { username?: string }>();
  const { execute: executeRestart } = useFetch<SystemCommandResponse, { username?: string }>();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleShutdown = async () => {
    try {
      const { data, error } = await executeShutdown(shutdownSystemAPI, { username: userName });

      if (error) {
        console.error('시스템 종료 실패:', error);
        alert('시스템 종료에 실패했습니다.');

        return;
      }

      if (data && data.status === 200) {
        // 전역 상태 업데이트 - 부팅 화면으로 전환
        setIsBooted(false);
      }
    } catch (err) {
      console.error('시스템 종료 중 오류:', err);
      alert('시스템 종료 중 오류가 발생했습니다.');
    }
  };

  const handleRestart = async () => {
    try {
      const { data, error } = await executeRestart(restartSystemAPI, { username: userName });

      if (error) {
        console.error('시스템 재시작 실패:', error);
        alert('시스템 재시작에 실패했습니다.');

        return;
      }

      if (data && data.status === 200) {
        // Restart는 shutdown → boot 순차 실행이므로 이미 booted 상태
        // 페이지 새로고침으로 깔끔하게 재시작 효과
        window.location.reload();
      }
    } catch (err) {
      console.error('시스템 재시작 중 오류:', err);
      alert('시스템 재시작 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="relative bottom-0 left-0 right-0 h-12 bg-linear-to-b from-zinc-900 to-black border-t border-zinc-800 flex items-center px-2 gap-2">
      {/* Start Button */}
      <button
        className="h-10 px-3 bg-linear-to-b from-zinc-700 to-zinc-800 hover:from-zinc-600 hover:to-zinc-700 border border-zinc-600 text-white rounded shadow-lg transition-all flex items-center gap-2"
        onClick={() => setShowSystemMenu(!showSystemMenu)}
      >
        <LayoutGrid className="w-5 h-5" />
      </button>

      {/* System Menu */}
      <SystemMenu
        isOpen={showSystemMenu}
        onClose={() => setShowSystemMenu(false)}
        onShutdown={handleShutdown}
        onRestart={handleRestart}
      />

      {/* DesktopBar Items Area */}
      <div className="flex-1 flex items-center gap-4 overflow-x-auto m-4">
        {windows.map((window) => (
          <WindowCard key={window.id} window={window} />
        ))}
      </div>

      {/* System Tray */}
      <div className="flex items-center gap-3 px-3 h-10 bg-zinc-800/50 border border-zinc-700 rounded">
        <div className="text-gray-300 text-sm">
          {currentTime.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="text-gray-400 text-xs">
          {currentTime.toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })}
        </div>
      </div>
    </div>
  );
}

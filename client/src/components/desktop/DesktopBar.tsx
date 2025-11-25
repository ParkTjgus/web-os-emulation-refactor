import { useEffect, useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import WindowCard from './WindowCard';
import { useWindowStore } from '@/store/windowStore';

export function DesktopBar() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const windows = useWindowStore((state) => state.windows);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bottom-0 left-0 right-0 h-12 bg-linear-to-b from-zinc-900 to-black border-t border-zinc-800 flex items-center px-2 gap-2">
      {/* Start Button */}
      <button className="h-10 px-3 bg-linear-to-b from-zinc-700 to-zinc-800 hover:from-zinc-600 hover:to-zinc-700 border border-zinc-600 text-white rounded shadow-lg transition-all flex items-center gap-2">
        <LayoutGrid className="w-5 h-5" />
      </button>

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

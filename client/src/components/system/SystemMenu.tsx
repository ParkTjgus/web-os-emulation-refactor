import { Power, RotateCw } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface SystemMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onShutdown: () => void;
  onRestart: () => void;
}

export default function SystemMenu({ isOpen, onClose, onShutdown, onRestart }: SystemMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  // 메뉴 외부 클릭 시 닫기
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      ref={menuRef}
      className="absolute bottom-14 left-2 w-48 bg-zinc-800 border border-zinc-700 rounded-lg shadow-2xl overflow-hidden"
    >
      <button
        type="button"
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-zinc-700 transition-colors text-white"
        onClick={() => {
          onShutdown();
          onClose();
        }}
      >
        <Power className="w-5 h-5 text-red-400" />
        <span>시스템 종료</span>
      </button>

      <div className="h-px bg-zinc-700" />

      <button
        type="button"
        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-zinc-700 transition-colors text-white"
        onClick={() => {
          onRestart();
          onClose();
        }}
      >
        <RotateCw className="w-5 h-5 text-yellow-400" />
        <span>다시 시작</span>
      </button>
    </div>
  );
}

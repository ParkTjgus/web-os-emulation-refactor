import { useEffect, useRef, useState } from 'react';
import { IconProps } from '@/types/desktop';

export function Icon({ id, name, icon: IconComponent, x, y, isSelected, onSelect, onDoubleClick }: IconProps) {
  const iconRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ x, y });
  const lastUpdateTime = useRef(0);

  useEffect(() => {
    if (!isDragging) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();

      // 16ms마다 업데이트 (약 60fps)
      if (now - lastUpdateTime.current < 16) {
        return;
      }

      lastUpdateTime.current = now;
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      setPosition({
        x: Math.max(0, newX),
        y: Math.max(0, newY),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) {
      return;
    }

    const rect = iconRef.current?.getBoundingClientRect();

    if (!rect) {
      return;
    }

    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
    onSelect(id);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(id);
  };

  return (
    <div
      ref={iconRef}
      className={`absolute flex flex-col items-center gap-1 p-2 rounded cursor-pointer select-none w-20 transition-colors ${
        isSelected ? 'bg-blue-500/30 border border-blue-400' : 'hover:bg-white/10'
      }`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
      }}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="w-16 h-16 bg-zinc-800 border border-zinc-700 rounded flex items-center justify-center shadow-lg group-hover:bg-zinc-700 transition-colors">
        <IconComponent className="w-10 h-10 text-blue-400" />
      </div>
      <span className="text-gray-200 text-sm drop-shadow-lg text-center wrap-break-word w-full">{name}</span>
    </div>
  );
}

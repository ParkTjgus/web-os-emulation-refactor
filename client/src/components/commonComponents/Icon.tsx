import { useEffect, useRef, useState } from 'react';
import { IconProps } from '@/types/desktop';

export function Icon({ id, name, icon: IconComponent, x, y, isSelected, onSelect, onDoubleClick }: IconProps) {
  const iconRef = useRef<HTMLDivElement>(null);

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
        left: `${x}px`,
        top: `${y}px`,
      }}
      onClick={handleClick}
      onDoubleClick={onDoubleClick}
    >
      <div className="w-16 h-16 bg-zinc-800 border border-zinc-700 rounded flex items-center justify-center shadow-lg group-hover:bg-zinc-700 transition-colors">
        <IconComponent className="w-10 h-10 text-blue-400" />
      </div>
      <span className="text-gray-200 text-sm drop-shadow-lg text-center wrap-break-word w-full">{name}</span>
    </div>
  );
}

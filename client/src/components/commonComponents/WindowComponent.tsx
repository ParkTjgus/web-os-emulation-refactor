import { useRef } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { WindowProps } from '@/types/window';
import { useWindowHandlers } from '@/hooks/windows/useWindowHandlers';

export function WindowComponent({
  id,
  title,
  x,
  y,
  width,
  height,
  zIndex,
  isMinimized,
  isMaximized,
  isActive,
  children,
}: WindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);

  const {
    handleTitleBarMouseDown,
    handleResizeMouseDown,
    handleWindowClick,
    handleClose,
    handleMinimize,
    handleMaximize,
  } = useWindowHandlers({
    id,
    width,
    height,
    isMaximized,
    isActive,
    windowRef,
  });

  return (
    <div
      ref={windowRef}
      className={`absolute flex flex-col overflow-hidden transition-shadow ${isActive ? 'shadow-2xl' : 'shadow-lg'}`}
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${width}px`,
        height: `${height}px`,
        zIndex,
        border: isActive ? '1px solid #52525b' : '1px solid #3f3f46',
        borderRadius: isMaximized ? '0' : '8px',
        display: isMinimized ? 'none' : 'block',
      }}
      onClick={handleWindowClick}
    >
      {/* Windows-style Title Bar */}
      <div
        className={`flex items-center justify-between px-2 h-8 select-none cursor-move ${
          isActive
            ? 'bg-linear-to-r from-zinc-900 to-zinc-800 border-b border-zinc-700'
            : 'bg-linear-to-r from-zinc-800 to-zinc-700 border-b border-zinc-600'
        }`}
        onMouseDown={handleTitleBarMouseDown}
        onDoubleClick={handleMaximize}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-4 h-4 shrink-0 bg-white/20 rounded" />
          <span className="text-white text-sm truncate">{title}</span>
        </div>

        {/* Windows-style control buttons */}
        <div className="flex items-center">
          <button
            onClick={handleMinimize}
            className="w-11 h-8 flex items-center justify-center hover:bg-white/20 transition-colors"
            aria-label="Minimize"
          >
            <Minus className="w-4 h-4 text-white" strokeWidth={2} />
          </button>
          <button
            onClick={handleMaximize}
            className="w-11 h-8 flex items-center justify-center hover:bg-white/20 transition-colors"
            aria-label="Maximize"
          >
            {isMaximized ? (
              <Copy className="w-3.5 h-3.5 text-white" strokeWidth={2} />
            ) : (
              <Square className="w-3.5 h-3.5 text-white" strokeWidth={2} />
            )}
          </button>
          <button
            onClick={handleClose}
            className="w-11 h-8 flex items-center justify-center hover:bg-red-600 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 text-white" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-hidden bg-white">{children}</div>

      {/* Resize handle, 임시적으로 우측 하단에만 resize 요소 있음 */}
      {!isMaximized && (
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
          onMouseDown={handleResizeMouseDown}
          style={{
            background: 'linear-gradient(135deg, transparent 50%, #888 50%)',
          }}
        />
      )}
    </div>
  );
}

import { useRef, useState, useEffect } from 'react';
import { X, Minus, Square, Copy } from 'lucide-react';
import { useWindowStore } from '@/store/windowStore';
import { WindowProps } from '@/types/window';
import { useThrottledEventSender } from '@/hooks/event/useThrottledEventSender';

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

	const [isDragging, setIsDragging] = useState(false);
	const [isResizing, setIsResizing] = useState(false);
	const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
	const [resizeStart, setResizeStart] = useState({
		x: 0,
		y: 0,
		width: 0,
		height: 0,
	});

	const { closeWindow, focusWindow, moveWindow, minimizeWindow, maximizeWindow, resizeWindow } = useWindowStore();
	// 마우스 이벤트 추가
	// TODO: id를 uuid로 변경 (현재는 windowStore에서 number로 되있음)
	const { sendMouseDown, sendMouseMove, sendMouseUp } = useThrottledEventSender(16);

	// Handle dragging
	useEffect(() => {
		if (!isDragging) return;

		const handleMouseDown = (e: MouseEvent) => {
			if (isMaximized) return;
			e.stopPropagation();

			sendMouseDown(id.toString(), { x: e.clientX, y: e.clientY });
		};

		const handleMouseMove = (e: MouseEvent) => {
			if (isMaximized) return;
			e.stopPropagation();

			const newX = e.clientX - dragOffset.x;
			const newY = Math.max(0, e.clientY - dragOffset.y);
			moveWindow(id, newX, newY);

			sendMouseMove(id.toString(), { x: e.clientX, y: e.clientY });
		};

		const handleMouseUp = (e: MouseEvent) => {
			setIsDragging(false);
			e.stopPropagation();

			sendMouseUp(id.toString(), { x: e.clientX, y: e.clientY });
		};

		document.addEventListener('mousedown', handleMouseDown);
		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);

		return () => {
			document.removeEventListener('mousedown', handleMouseDown);
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		};
	}, [isDragging, dragOffset, id, moveWindow, isMaximized, sendMouseDown, sendMouseMove, sendMouseUp]);

	// Handle resizing
	useEffect(() => {
		if (!isResizing) return;

		const handleMouseDown = (e: MouseEvent) => {
			e.stopPropagation();

			sendMouseDown(id.toString(), { x: e.clientX, y: e.clientY });
		};

		const handleMouseMove = (e: MouseEvent) => {
			const deltaX = e.clientX - resizeStart.x;
			const deltaY = e.clientY - resizeStart.y;
			const newWidth = Math.max(300, resizeStart.width + deltaX);
			const newHeight = Math.max(200, resizeStart.height + deltaY);

			sendMouseMove(id.toString(), { x: e.clientX, y: e.clientY });

			resizeWindow(id, newWidth, newHeight);
		};

		const handleMouseUp = (e: MouseEvent) => {
			setIsResizing(false);

			e.stopPropagation();
			sendMouseUp(id.toString(), { x: e.clientX, y: e.clientY });
		};

		document.addEventListener('mousedown', handleMouseDown);
		document.addEventListener('mousemove', handleMouseMove);
		document.addEventListener('mouseup', handleMouseUp);

		return () => {
			document.removeEventListener('mousedown', handleMouseDown);
			document.removeEventListener('mousemove', handleMouseMove);
			document.removeEventListener('mouseup', handleMouseUp);
		};
	}, [isResizing, resizeStart, id, resizeWindow, sendMouseDown, sendMouseMove, sendMouseUp]);

	const handleTitleBarMouseDown = (e: React.MouseEvent) => {
		if (e.button !== 0) return; // Only left click
		// e.button은 마우스 이벤트에서 어떤 버튼이 클릭되었는지를 나타내는 숫자
		// 0은 왼쪽, 1은 가운데(휠), 2는 오른쪽 버튼

		const rect = windowRef.current?.getBoundingClientRect();
		if (!rect) return;

		setDragOffset({
			x: e.clientX - rect.left,
			y: e.clientY - rect.top,
		});
		setIsDragging(true);
		focusWindow(id);
	};

	const handleResizeMouseDown = (e: React.MouseEvent) => {
		e.stopPropagation();
		if (isMaximized) return;

		setResizeStart({
			x: e.clientX,
			y: e.clientY,
			width,
			height,
		});
		setIsResizing(true);
	};

	const handleWindowClick = () => {
		if (!isActive) {
			focusWindow(id);
		}
	};

	const handleClose = (e: React.MouseEvent) => {
		e.stopPropagation();
		closeWindow(id);
	};

	const handleMinimize = (e: React.MouseEvent) => {
		e.stopPropagation();
		minimizeWindow(id);
	};

	const handleMaximize = (e: React.MouseEvent) => {
		e.stopPropagation();
		maximizeWindow(id);
	};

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

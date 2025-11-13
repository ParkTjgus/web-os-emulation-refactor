import { useState, useEffect } from 'react';
import { Terminal as TerminalIcon, FileText, LayoutGrid } from 'lucide-react';
import { useWindowStore } from '@/store/windowStore';

export function DesktopBar() {
	const [currentTime, setCurrentTime] = useState(new Date());

	useEffect(() => {
		const timer = setInterval(() => {
			setCurrentTime(new Date());
		}, 60000); // 1분마다 currentTime 렌더링으로 변경
		return () => clearInterval(timer);
	}, []);

	const { windows, minimizeWindow, restoreWindow } = useWindowStore();

	return (
		<div className="bottom-0 left-0 right-0 h-12 bg-linear-to-b from-zinc-900 to-black border-t border-zinc-800 flex items-center px-2 gap-2">
			{/* Start Button */}
			<button className="h-10 px-3 bg-linear-to-b from-zinc-700 to-zinc-800 hover:from-zinc-600 hover:to-zinc-700 border border-zinc-600 text-white rounded shadow-lg transition-all flex items-center gap-2">
				<LayoutGrid className="w-5 h-5" />
			</button>

			{/* DesktopBar Items Area */}
			{/* Taskbar Items */}
			<div className="flex-1 flex items-center gap-1 overflow-x-auto">
				{windows.map((window) => (
					<button
						key={window.id}
						onClick={() => {
							if (window.isMinimized) {
								// 최소화된 상태라면 창 복구
								restoreWindow(window.id);
							} else {
								// 최소화되지 않은 상태라면 최소화 시키기
								minimizeWindow(window.id);
							}
						}}
						className={`cursor-pointer h-10 px-4 rounded transition-all flex items-center gap-2 border ${
							!window.isMinimized
								? 'bg-zinc-700 text-white shadow-inner border-zinc-600'
								: 'bg-zinc-800 text-gray-300 hover:bg-zinc-700 border-zinc-700'
						}`}
					>
						{renderTaskbarItems(window.title)}
						<span className="text-sm truncate max-w-[150px]">{window.title}</span>
					</button>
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

function renderTaskbarItems(type: string) {
	switch (type) {
		case 'Terminal':
			return <TerminalIcon className="w-4 h-4" />;
		case 'Notepad':
			return <FileText className="w-4 h-4" />;
		// 필요한 바탕화면 타입 추가
		default:
			return <></>;
	}
}

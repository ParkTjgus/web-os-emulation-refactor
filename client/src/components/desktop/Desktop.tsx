import { useState } from 'react';
import { Terminal, FileText, Folder } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Icon } from '@/components/commonComponents/Icon';
import { IconData } from '@/types/desktop';
import { WindowManager } from '@/components/windowManager/WindowManager';
import { useWindowStore } from '@/store/windowStore';
import { TerminalApp } from '@/components/terminal/TerminalApp';
import { maxZIndexObj } from '@/constants/constants';

const INITIAL_ICONS: IconData[] = [
	{ id: '1', name: 'Terminal', icon: Terminal, x: 20, y: 20 },
	{ id: '2', name: 'Notepad', icon: FileText, x: 20, y: 120 },
	{ id: '3', name: 'Documents', icon: Folder, x: 20, y: 220 },
];

export function Desktop() {
	const [icons] = useState<IconData[]>(INITIAL_ICONS);
	const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
	const createWindow = useWindowStore((state) => state.createWindow);

	const handleDesktopClick = () => {
		setSelectedIcon(null);
	};

	const handleIconSelect = (id: string) => {
		setSelectedIcon(id);
	};

	const handleIconDoubleClick = (iconType: string) => {
		if (iconType === 'Terminal') {
			// TODO: 서버 API를 통해 윈도우 생성 (서버가 UUID와 zIndex 반환)
			const windowId = uuidv4();
			const zIndex = maxZIndexObj.zIndex++;

			createWindow(
				windowId,
				'Terminal', // 제목
				100 + Math.random() * 100, // x (랜덤)
				10 + Math.random() * 100, // y (랜덤)
				TerminalApp, // 내용
				800, // 너비
				600, // 높이
				zIndex,
			);
		}
		// TODO: NotePad 등 여러가지 Icon 창 열기
		// 그 외, window_open 명령어 대응해서 서버 연동 및 전역 상태 추가하기
	};

	return (
		<div
			className="relative w-full bg-linear-to-br from-gray-900 via-zinc-900 to-black overflow-hidden"
			style={{ height: 'calc(100vh - 48px)' }}
			onClick={handleDesktopClick}
		>
			{/* Desktop Icons */}
			{icons.map((icon) => (
				<Icon
					key={icon.id}
					id={icon.id}
					name={icon.name}
					icon={icon.icon}
					x={icon.x}
					y={icon.y}
					isSelected={selectedIcon === icon.id}
					onSelect={handleIconSelect}
					onDoubleClick={() => handleIconDoubleClick(icon.name)}
				/>
			))}

			{/* 모든 창 렌더링 */}
			<WindowManager />
		</div>
	);
}

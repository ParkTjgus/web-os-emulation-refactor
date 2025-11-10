import { useWindowStore } from '@/store/windowStore';
import { WindowApplication } from '@/types/window';
import { cloneElement, ReactElement } from 'react';

export function WindowManager() {
	const windows = useWindowStore((state) => state.windows);
	const focusWindow = useWindowStore((state) => state.focusWindow);

	const handleClick = (windowId: number) => {
		focusWindow(windowId);
	};

	return (
		<div className="w-full h-full bg-transparent">
			{windows.map((window) => (
				<div
					key={window.id}
					style={{
						position: 'absolute',
						left: window.x,
						top: window.y,
						zIndex: window.zIndex,
					}}
					onClick={() => handleClick(window.id)}
				>
					{cloneElement(window.content as ReactElement<WindowApplication>, {
						width: window.width,
						height: window.height,
						windowId: window.id,
					})}
				</div>
			))}
		</div>
	);
}

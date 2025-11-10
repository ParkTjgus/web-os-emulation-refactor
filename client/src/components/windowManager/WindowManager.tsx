import { useWindowStore } from '@/store/windowStore';
import { WindowApplication } from '@/types/window';
import { cloneElement, ReactElement } from 'react';

export function WindowManager() {
	const windows = useWindowStore((state) => state.windows);

	return (
		<div className="w-full h-screen bg-transparent">
			{windows.map((window) => (
				<div key={window.id}>
					{cloneElement(window.content as ReactElement<WindowApplication>, {
						width: window.width,
						height: window.height,
					})}
				</div>
			))}
		</div>
	);
}

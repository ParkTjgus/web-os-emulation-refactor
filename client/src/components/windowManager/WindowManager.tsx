import { useWindowStore } from '@/store/windowStore';

export function WindowManager() {
	const windows = useWindowStore((state) => state.windows);
	const focusWindow = useWindowStore((state) => state.focusWindow);

	return (
		<div className="w-full h-full bg-transparent">
			{windows.map((window) => {
				const ContentComponent = window.content;
				return (
					<div
						key={window.id}
						className="absolute"
						style={{
							left: `${window.x}px`,
							top: `${window.y}px`,
							zIndex: window.zIndex,
						}}
						onClick={() => focusWindow(window.id)}
					>
						<ContentComponent width={window.width} height={window.height} windowId={window.id} />
					</div>
				);
			})}
		</div>
	);
}

import { useWindowStore } from '@/store/windowStore';

export function WindowManager() {
	const windows = useWindowStore((state) => Object.values(state.windows));

	return (
		<div className="window-manager">
			{windows.map((window) => (
				<> {window.title} </>
				// <WindowComponent key={window.id} windowId={window.id} />
			))}
		</div>
	);
}

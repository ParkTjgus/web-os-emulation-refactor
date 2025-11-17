import { useWindowStore } from '@/store/windowStore';
import { Window, WindowCardProps, WindowStore } from '@/types/window';
import { getWindowIcon } from '@/utils/getWindowIcon';

const WindowCard = ({ window }: WindowCardProps) => {
	const WindowIcon = getWindowIcon(window.title);

	const closeWindow = useWindowStore((state) => state.closeWindow);
	const restoreWindow = useWindowStore((state) => state.restoreWindow);
	const minimizeWindow = useWindowStore((state) => state.minimizeWindow);

	return (
		<div
			key={window.id}
			className="flex items-center gap-2 font-bold text-white hover:bg-zinc-700 p-2 rounded cursor-pointer"
			onClick={() => minimizeOrRestoreWindow(window, restoreWindow, minimizeWindow)}
		>
			<div>{WindowIcon && <WindowIcon size={20} />}</div>
			<div>{window.title}</div>
			<div className="rounded px-2 hover:bg-blue-400" onClick={() => closeWindow(window.id)}>
				X
			</div>
		</div>
	);
};

export default WindowCard;

function minimizeOrRestoreWindow(
	window: Pick<Window, 'id' | 'title' | 'isMinimized'>,
	restoreWindow: WindowStore['restoreWindow'],
	minimizeWindow: WindowStore['minimizeWindow'],
) {
	if (window.isMinimized) {
		restoreWindow(window.id);
	} else {
		minimizeWindow(window.id);
	}
}

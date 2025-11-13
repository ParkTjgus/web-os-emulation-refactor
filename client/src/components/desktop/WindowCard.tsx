import { useWindowStore } from '@/store/windowStore';
import { WindowCardProps } from '@/types/window';
import { getWindowIcon } from '@/utils/getWindowIcon';

const WindowCard = ({ window }: WindowCardProps) => {
	const WindowIcon = getWindowIcon(window.title);

	const focusWindow = useWindowStore((state) => state.focusWindow);

	return (
		<div
			className="flex gap-2 font-bold text-white hover:bg-zinc-700 p-2 rounded"
			onClick={() => focusWindow(window.id)}
		>
			<div>{WindowIcon && <WindowIcon size={20} />}</div>
			<div key={window.id}>{window.title}</div>
		</div>
	);
};

export default WindowCard;

import { WindowCardProps } from '@/types/window';
import { getWindowIcon } from '@/utils/getWindowIcon';
import { useWindowHandlers } from '@/hooks/windows/useWindowHandlers';

const WindowCard = ({ window }: WindowCardProps) => {
	const WindowIcon = getWindowIcon(window.title);

	const { handleClose, handleMinimize, handleRestore } = useWindowHandlers({
		id: window.id,
	});

	const handleToggleMinimize = () => {
		if (window.isMinimized) {
			handleRestore();
		} else {
			handleMinimize();
		}
	};

	return (
		<div
			key={window.id}
			className="flex items-center gap-2 font-bold text-white hover:bg-zinc-700 p-2 rounded cursor-pointer"
			onClick={handleToggleMinimize}
		>
			<div>{WindowIcon && <WindowIcon size={20} />}</div>
			<div>{window.title}</div>
			<button type="button" className="rounded px-2 hover:bg-blue-400" onClick={handleClose}>
				X
			</button>
		</div>
	);
};

export default WindowCard;

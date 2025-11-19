import { GuiEvent, WindowCreateData, PositionUpdateData, SizeUpdateData } from '@/types/gui-event';

export const isValidCreateData = (data: GuiEvent['data']): data is WindowCreateData => {
	const { windowId, title, appName, x, y, width, height, zIndex } = data;
	return (
		Boolean(windowId) &&
		Boolean(title) &&
		Boolean(appName) &&
		x !== undefined &&
		y !== undefined &&
		width !== undefined &&
		height !== undefined &&
		zIndex !== undefined
	);
};

export const isPositionUpdate = (data: GuiEvent['data']): data is PositionUpdateData => {
	return Boolean(data.windowId) && data.x !== undefined && data.y !== undefined;
};

export const isSizeUpdate = (data: GuiEvent['data']): data is SizeUpdateData => {
	return Boolean(data.windowId) && data.width !== undefined && data.height !== undefined;
};

export const isZIndexUpdate = (data: GuiEvent['data']): boolean => {
	return Boolean(data.windowId) && data.zIndex !== undefined;
};

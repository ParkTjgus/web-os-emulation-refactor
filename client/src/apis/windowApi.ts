import { ApiFn } from '@/types/fetch';
import { WindowOpenResponse, WindowListResponse, WindowCloseResponse } from '@/types/response';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// TODO: username, userId에 맞춰서 queryString 및 api명세에 맞게 변경
export const windowOpenAPI: ApiFn<WindowOpenResponse> = async () => {
	const response = await fetch(`${API_BASE_URL}/system/window`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({}),
	});

	return response;
};

export const windowListAPI: ApiFn<WindowListResponse> = async () => {
	const response = await fetch(`${API_BASE_URL}/system/window`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	return response;
};

export const windowCloseAPI: ApiFn<WindowCloseResponse> = async () => {
	const response = await fetch(`${API_BASE_URL}/system/window/:windowId`, {
		method: 'DELETE',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	return response;
};

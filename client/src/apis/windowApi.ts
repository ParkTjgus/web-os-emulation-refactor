import { ApiFn } from '@/types/fetch';
import { WindowOpenResponse, WindowListResponse, WindowCloseResponse } from '@/types/response';
import { objectToQueryString } from '@/utils/objectToQueryString';
import { API_BASE_URL } from '@/constants/constants';
import { windowDto } from '@/types/response';

export const windowOpenAPI: ApiFn<WindowOpenResponse, { username: string; windows: windowDto[] }> = async (params) => {
	const response = await fetch(`${API_BASE_URL}/windows`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify(params),
	});

	return response;
};

export const windowListAPI: ApiFn<WindowListResponse> = async () => {
	const response = await fetch(`${API_BASE_URL}/windows`, {
		method: 'GET',
		headers: {
			'Content-Type': 'application/json',
		},
	});

	return response;
};

export const windowCloseAPI: ApiFn<WindowCloseResponse, { windowId: string; username: string }> = async (params) => {
	const queryString = objectToQueryString(params || {});

	const response = await fetch(`${API_BASE_URL}/windows${queryString}`, {
		method: 'DELETE',
		headers: { 'Content-Type': 'application/json' },
	});

	return response;
};

import { ApiFn } from '@/types/fetch';
import { SyscallRequest } from '@/types/request';
import { SyscallResponse, SystemCommandResponse, SystemStatusResponse } from '@/types/response';

// System Command APIs
export const bootSystemAPI: ApiFn<SystemCommandResponse> = async () => {
	const response = await fetch('http://localhost:3000/system/boot', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({}),
	});

	return response.json();
};

export const shutdownSystemAPI: ApiFn<SystemCommandResponse, { username?: string }> = async (params) => {
	const response = await fetch('http://localhost:3000/system/shutdown', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ username: params?.username }),
	});

	return response.json();
};

export const restartSystemAPI: ApiFn<SystemCommandResponse, { username?: string }> = async (params) => {
	const response = await fetch('http://localhost:3000/system/restart', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ username: params?.username }),
	});

	return response.json();
};

export const getSystemStatusAPI: ApiFn<SystemStatusResponse> = async () => {
	const response = await fetch('http://localhost:3000/system/status', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({}),
	});

	return response.json();
};

export const executeSyscallAPI: ApiFn<SyscallResponse, SyscallRequest> = async (params) => {
	const response = await fetch('http://localhost:3000/syscall', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			command: params?.command || '',
			data: params?.data,
		}),
	});

	if (!response.ok) {
		throw new Error(`Execute syscall failed: ${response.statusText}`);
	}

	return response.json();
};

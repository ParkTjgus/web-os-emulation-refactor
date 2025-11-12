import { ApiFn } from '@/types/fetch';
import { StatusResponse } from '@/types/request';

export const testAPI: ApiFn<StatusResponse> = async () => {
	console.log('testAPI called');
	return {
		status: 'OK',
		message: 'System is running smoothly',
	};
};

export const test2API: ApiFn<StatusResponse, string> = async (param?: string) => {
	return {
		status: 'OK',
		message: `Received parameter: ${param || 'null'}`,
	};
};

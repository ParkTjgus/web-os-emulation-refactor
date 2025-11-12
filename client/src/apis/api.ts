export const testAPI = () => {
	console.log('testAPI called');
	return {
		status: 'OK',
		message: 'System is running smoothly',
	};
};

export const test2API = (param?: string) => {
	return {
		status: 'OK',
		message: `Received parameter: ${param || 'null'}`,
	};
};

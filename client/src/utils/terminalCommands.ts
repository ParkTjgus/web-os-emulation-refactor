import { CommandMap } from '@/types/terminal';
import { testAPI, test2API } from '@/apis/api';
import { ExecuteFn } from '@/types/fetch';

export const createCommandHandlers = (execute: ExecuteFn): CommandMap => ({
	'/system/status': async () => {
		const result = await execute(testAPI);
		console.log(result);
	},

	'/system/boot': async (args) => {
		const result = await execute(test2API, args?.[0]);
		console.log(result);
	},

	'/system/shutdown': async () => {
		const result = await execute(testAPI);
		console.log(result);
	},
});

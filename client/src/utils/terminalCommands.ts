import { CommandMap } from '@/types/terminal';
import { testAPI, test2API } from '@/apis/api';
import { ExecuteFn } from '@/types/fetch';

export const createCommandHandlers = (execute: ExecuteFn): CommandMap => ({
	clear: (term) => {
		term.clear();
		term.writeln('\x1b[38;2;96;165;240mWebOS Terminal v1.0.0\x1b[0m');
		term.writeln('\x1b[38;2;96;165;240mType "help" for available commands\x1b[0m');
	},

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

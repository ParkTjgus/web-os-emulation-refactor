import { CommandMap } from '@/types/terminal';
import { ExecuteFn } from '@/types/fetch';
import { UseFetchResult } from '@/types/fetch';
import { getSystemStatusAPI, bootSystemAPI, shutdownSystemAPI, restartSystemAPI, executeSyscallAPI } from '@/apis/api';
import type { SystemStatusResponse, SystemCommandResponse, SyscallResponse } from '@/types/response';
import type { SyscallRequest, SystemCommandParams } from '@/types/request';
import { PollingHelpers } from '@/types/polling';
import type { Terminal as XTerm } from '@xterm/xterm';

export const createCommandHandlers = (execute: ExecuteFn, pollingHelpers?: PollingHelpers): CommandMap => {
	return {
		'/system/status': async (term) => {
			try {
				const result = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
				const status = handleApiResult(result, term, 'Failed to fetch system status');

				if (!status) return;

				const formattedLines = formatSystemStatus(status).split('\n');
				formattedLines.forEach((line) => {
					term?.writeln(line);
				});
			} catch (error) {
				term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
			}
		},

		'/system/boot': async (term) => {
			try {
				const result = (await execute(bootSystemAPI)) as UseFetchResult<SystemCommandResponse> | undefined;
				const response = handleApiResult(result, term, 'Failed to boot system');

				if (!response) return;

				const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
				const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

				if (!currentStatus) return;

				if (currentStatus.isBooted) {
					term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
					return;
				}

				if (pollingHelpers?.createPolling) {
					const polling = pollingHelpers.createPolling(
						getSystemStatusAPI,
						(data: SystemStatusResponse) => !data.isBooted,
						(data: SystemStatusResponse) => {
							term?.writeln(
								`\x1b[1;33mBooting... (Status: ${data.isBooted ? '\x1b[1;32mBooted\x1b[0m' : '\x1b[1;31mBooting\x1b[0m'})\x1b[0m`,
							);

							if (data.isBooted) {
								term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
							}
						},
						(err) => {
							term?.writeln(`\x1b[1;31mPolling error: ${err.message}\x1b[0m`);
						},
					);
					polling.start();
				}
			} catch (error) {
				term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
			}
		},

		'/system/shutdown': async (term, args) => {
			try {
				const params = parseCommandParams(args);
				const result = (await execute(shutdownSystemAPI, params)) as UseFetchResult<SystemCommandResponse> | undefined;
				const response = handleApiResult(result, term, 'Failed to shutdown system');

				if (!response) return;

				const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
				const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

				if (!currentStatus) return;

				if (!currentStatus.isBooted) {
					term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
					return;
				}

				if (pollingHelpers?.createPolling) {
					const polling = pollingHelpers.createPolling(
						getSystemStatusAPI,
						(data: SystemStatusResponse) => data.isBooted,
						(data: SystemStatusResponse) => {
							term?.writeln(
								`\x1b[1;33mShutting down... (Status: ${data.isBooted ? '\x1b[1;31mRunning\x1b[0m' : '\x1b[1;32mShutdown\x1b[0m'})\x1b[0m`,
							);

							if (!data.isBooted) {
								term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
							}
						},
						(err) => {
							term?.writeln(`\x1b[1;31mPolling error: ${err.message}\x1b[0m`);
						},
					);
					polling.start();
				}
			} catch (error) {
				term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
			}
		},

		'/system/restart': async (term, args) => {
			try {
				const params = parseCommandParams(args);
				const result = (await execute(restartSystemAPI, params)) as UseFetchResult<SystemCommandResponse> | undefined;
				const response = handleApiResult(result, term, 'Failed to restart system');

				if (!response) return;

				const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
				const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

				if (!currentStatus) return;

				if (currentStatus.isBooted) {
					term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
					return;
				}

				if (pollingHelpers?.createPolling) {
					const polling = pollingHelpers.createPolling(
						getSystemStatusAPI,
						(data: SystemStatusResponse) => !data.isBooted,
						(data: SystemStatusResponse) => {
							term?.writeln(
								`\x1b[1;33mRestarting... (Status: ${data.isBooted ? '\x1b[1;32mBooted\x1b[0m' : '\x1b[1;31mRestarting\x1b[0m'})\x1b[0m`,
							);

							if (data.isBooted) {
								term?.writeln(`\x1b[1;32m${response.message}\x1b[0m`);
							}
						},
						(err) => {
							term?.writeln(`\x1b[1;31mPolling error: ${err.message}\x1b[0m`);
						},
					);
					polling.start();
				}
			} catch (error) {
				term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
			}
		},

		/* FileSystemHandler 명령어들 */
		cd: async (term, args) => {
			await handleSyscallCommand(term, execute, 'cd', args);
		},
		pwd: async (term) => {
			await handleSyscallCommand(term, execute, 'pwd');
		},
		cat: async (term, args) => {
			await handleSyscallCommand(term, execute, 'cat', args);
		},
		ls: async (term, args) => {
			await handleSyscallCommand(term, execute, 'ls', args);
		},
		mkdir: async (term, args) => {
			await handleSyscallCommand(term, execute, 'mkdir', args);
		},
		rm: async (term, args) => {
			await handleSyscallCommand(term, execute, 'rm', args);
		},
		write: async (term, args) => {
			await handleSyscallCommand(term, execute, 'write', args);
		},
		exec: async (term, args) => {
			await handleSyscallCommand(term, execute, 'exec', args);
		},

		/* BuiltinCommandHandler 명령어들 */
		echo: async (term, args) => {
			await handleSyscallCommand(term, execute, 'echo', args);
		},
		date: async (term) => {
			await handleSyscallCommand(term, execute, 'date');
		},
		help: async (term) => {
			await handleSyscallCommand(term, execute, 'help');
		},
		uname: async (term) => {
			await handleSyscallCommand(term, execute, 'uname');
		},
		shutdown: async (term) => {
			await handleSyscallCommand(term, execute, 'shutdown');
		},
		clear: async (term) => {
			await handleSyscallCommand(term, execute, 'clear');
		},
	};
};

/**
 * API 실행 결과를 검증하고 에러 처리
 * @param result API 실행 결과
 * @param term 터미널
 * @param errorMessage 에러 메시지
 * @returns 검증된 데이터 또는 null (에러 발생 시)
 */
const handleApiResult = <T>(
	result: UseFetchResult<T> | undefined,
	term: XTerm | undefined,
	errorMessage: string,
): T | null => {
	if (!result) {
		term?.writeln(`\x1b[1;31mError: ${errorMessage}\x1b[0m`);
		return null;
	}

	if (result.error) {
		term?.writeln(`\x1b[1;31mError: ${result.error.message}\x1b[0m`);
		return null;
	}

	if (!result.data) {
		term?.writeln(`\x1b[1;31mError: ${errorMessage}\x1b[0m`);
		return null;
	}

	return result.data;
};

/**
 * 시스템 상태를 터미널에 포맷팅하여 표시
 * @param status 시스템 상태
 * @returns 포맷팅된 시스템 상태
 */
const formatSystemStatus = (status: SystemStatusResponse): string => {
	const lines = [
		'\x1b[1;36m=== System Status ===\x1b[0m',
		`\x1b[1;33mBooted:\x1b[0m ${status.isBooted ? '\x1b[1;32mYes\x1b[0m' : '\x1b[1;31mNo\x1b[0m'}`,
		`\x1b[1;33mFile System:\x1b[0m ${status.isFileSystemMounted ? '\x1b[1;32mMounted\x1b[0m' : '\x1b[1;31mNot Mounted\x1b[0m'}`,
		`\x1b[1;33mNetwork:\x1b[0m ${status.isNetworkOnline ? '\x1b[1;32mOnline\x1b[0m' : '\x1b[1;31mOffline\x1b[0m'}`,
		`\x1b[1;33mUser Session:\x1b[0m ${status.isUserSessionActive ? '\x1b[1;32mActive\x1b[0m' : '\x1b[1;31mInactive\x1b[0m'}`,
		`\x1b[1;33mActive Processes:\x1b[0m \x1b[1;37m${status.activeProcesses}\x1b[0m`,
		`\x1b[1;33mActive Windows:\x1b[0m \x1b[1;37m${status.activeWindows}\x1b[0m`,
		`\x1b[1;33mLast Event:\x1b[0m \x1b[1;37m${status.lastEvent}\x1b[0m`,
	];

	if (status.version) {
		lines.push(`\x1b[1;33mVersion:\x1b[0m \x1b[1;37m${status.version}\x1b[0m`);
	}

	return lines.join('\n');
};

/**
 * 명령어 파라미터를 파싱하여 username 추출
 * @param args 명령어 파라미터
 * @returns 파싱된 명령어 파라미터 (username)
 */
const parseCommandParams = (args?: string[]): SystemCommandParams => {
	if (!args || args.length === 0) {
		return {};
	}

	return {
		username: args[0],
	};
};

/**
 * Syscall 명령어 실행 헬퍼 함수
 * @param term 터미널
 * @param execute API 실행 함수
 * @param command 명령어
 * @param args 명령어 인수
 */
const handleSyscallCommand = async (
	term: XTerm | undefined,
	execute: ExecuteFn,
	command: string,
	args?: string[],
): Promise<void> => {
	try {
		const data = args ? args.join(' ') : '';
		const request: SyscallRequest = { command, data };

		const result = (await execute(executeSyscallAPI, request)) as UseFetchResult<SyscallResponse> | undefined;
		const response = handleApiResult(result, term, `Failed to execute ${command}`);

		if (!response) return;

		if (response.output === 'CLEAR') {
			term?.clear();
			term?.writeln('\x1b[38;2;96;165;240mWebOS Terminal v1.0.0\x1b[0m');
			term?.writeln('\x1b[38;2;96;165;240mType "help" for available commands\x1b[0m');
			return;
		}

		const lines = response.output.split('\n');
		lines.forEach((line) => {
			if (line.startsWith('Error:')) {
				term?.writeln(`\x1b[1;31m${line}\x1b[0m`);
			} else {
				term?.writeln(line);
			}
		});
	} catch (error) {
		term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
	}
};

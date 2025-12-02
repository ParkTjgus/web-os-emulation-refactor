import type { Terminal as XTerm } from '@xterm/xterm';
import { ExecuteFn } from '@/types/fetch';
import type { SyscallRequest } from '@/types/request';
import type { SyscallResponse } from '@/types/response';
import { handleApiResult } from '@utils/handle/handleApi';
import { UseFetchResult } from '@/types/fetch';
import { executeSyscallAPI } from '@/apis/api';

/**
 * Syscall 명령어 실행 헬퍼 함수
 * @param term 터미널
 * @param execute API 실행 함수
 * @param command 명령어
 * @param args 명령어 인수
 */
export const handleSyscallCommand = async (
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

    if (!response) {
      return;
    }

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

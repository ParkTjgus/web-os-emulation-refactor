import type { Terminal as XTerm } from '@xterm/xterm';
import { ExecuteFn, UseFetchResult } from '@/types/fetch';
import type { SyscallRequest } from '@/types/request';
import type { SyscallResponse } from '@/types/response';
import { handleApiResult } from '@utils/handle/handleApi';
import { executeSyscallAPI } from '@/apis/api';

/**
 * Syscall 명령어를 실행하고 그 결과를 터미널에 출력합니다.
 * @param term - 출력을 위한 XTerm 인스턴스.
 * @param execute - API 호출을 실행하는 함수.
 * @param command - 실행할 명령어.
 * @param args - 명령어에 전달할 인자 배열.
 * @param terminalId - 터미널 고유 식별자 (선택적).
 */
export const handleSyscallCommand = async (
  term: XTerm | undefined,
  execute: ExecuteFn,
  command: string,
  args?: string[],
  _terminalId?: string,
): Promise<void> => {
  // 터미널 인스턴스가 없으면 아무것도 할 수 없습니다.
  if (!term) {
    console.error('[handleSyscallCommand] Terminal instance not provided.');

    return;
  }

  try {
    const data = args ? args.join(' ') : '';
    const request: SyscallRequest = { command, data };

    // API를 통해 시스템 콜을 실행합니다.
    const result = (await execute(executeSyscallAPI, request)) as UseFetchResult<SyscallResponse> | undefined;

    // API 결과를 검증하고, 실패 시 메시지를 출력합니다.
    const response = handleApiResult(result, term, `Failed to execute command: ${command}`);

    // 응답이 없거나 응답에 output이 없으면 여기서 중단합니다.
    if (!response?.output) {
      return;
    }

    // 'clear' 명령어는 터미널을 초기화하는 특수 케이스로 처리합니다.
    if (response.output === 'CLEAR') {
      term.clear();
      term.writeln('\x1b[38;2;96;165;240mWebOS Terminal v1.0.0\x1b[0m');
      term.writeln('\x1b[38;2;96;165;240mType "help" for available commands\x1b[0m');

      return;
    }

    // 응답 출력을 줄 단위로 나누어 터미널에 씁니다.
    const lines = response.output.split('\n');

    for (const line of lines) {
      if (line.startsWith('Error:')) {
        // 에러 메시지는 빨간색으로 표시합니다.
        term.writeln(`\x1b[1;31m${line}\x1b[0m`);
      } else {
        term.writeln(line);
      }
    }
  } catch (error) {
    // 예기치 못한 에러를 처리하고 터미널에 메시지를 출력합니다.
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    term.writeln(`\x1b[1;31mError: ${errorMessage}\x1b[0m`);
    console.error(`[handleSyscallCommand] Uncaught error on command '${command}':`, error);
  }
};

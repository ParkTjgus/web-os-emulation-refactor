import type { Terminal as XTerm } from '@xterm/xterm';
import { bootSystemAPI, getSystemStatusAPI, restartSystemAPI, shutdownSystemAPI } from '@/apis/api';
import { ExecuteFn } from '@/types/fetch';
import { handleApiResult } from '@utils/handle/handleApi';
import { formatSystemStatus } from '@/utils/formatFunctions';
import { UseFetchResult } from '@/types/fetch';
import type { SystemCommandResponse, SystemStatusResponse } from '@/types/response';
import { PollingHelpers } from '@/types/polling';
import { parseCommandParams } from '@utils/parseCommandParams';

/**
 * SystemStatus 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 */
export const handleSystemStatusCommand = async (execute: ExecuteFn, term: XTerm | undefined): Promise<void> => {
  try {
    const result = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
    const status = handleApiResult(result, term, 'Failed to fetch system status');

    if (!status) {
      return;
    }

    const formattedLines = formatSystemStatus(status).split('\n');
    formattedLines.forEach((line) => {
      term?.writeln(line);
    });
  } catch (error) {
    term?.writeln(`\x1b[1;31mError: ${error instanceof Error ? error.message : 'Unknown error'}\x1b[0m`);
  }
};

/**
 * SystemBoot 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 * @param pollingHelpers 폴링 헬퍼 도구
 */
export const handleSystemBootCommand = async (
  execute: ExecuteFn,
  term: XTerm | undefined,
  pollingHelpers?: PollingHelpers,
): Promise<void> => {
  try {
    const result = (await execute(bootSystemAPI)) as UseFetchResult<SystemCommandResponse> | undefined;
    const response = handleApiResult(result, term, 'Failed to boot system');

    if (!response) {
      return;
    }

    const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
    const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

    if (!currentStatus) {
      return;
    }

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
};

/**
 * SystemShutdown 명령어 실행 헬퍼 함수
 * @param execute 실행 함수
 * @param term 터미널
 * @param pollingHelpers 폴링 헬퍼 도구
 */
export const handleSystemShutdownCommand = async (
  execute: ExecuteFn,
  term: XTerm | undefined,
  args: string[] | undefined,
  pollingHelpers?: PollingHelpers,
): Promise<void> => {
  try {
    const params = parseCommandParams(args);
    const result = (await execute(shutdownSystemAPI, params)) as UseFetchResult<SystemCommandResponse> | undefined;
    const response = handleApiResult(result, term, 'Failed to shutdown system');

    if (!response) {
      return;
    }

    const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
    const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

    if (!currentStatus) {
      return;
    }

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
};

/**
 * SystemRestart 명령어 실행 헬퍼 함수
 * @param term 터미널
 */
export const handleSystemRestartCommand = async (
  execute: ExecuteFn,
  term: XTerm | undefined,
  args: string[] | undefined,
  pollingHelpers?: PollingHelpers,
): Promise<void> => {
  try {
    const params = parseCommandParams(args);
    const result = (await execute(restartSystemAPI, params)) as UseFetchResult<SystemCommandResponse> | undefined;
    const response = handleApiResult(result, term, 'Failed to restart system');

    if (!response) {
      return;
    }

    const statusResult = (await execute(getSystemStatusAPI)) as UseFetchResult<SystemStatusResponse> | undefined;
    const currentStatus = handleApiResult(statusResult, term, 'Failed to fetch system status');

    if (!currentStatus) {
      return;
    }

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
};

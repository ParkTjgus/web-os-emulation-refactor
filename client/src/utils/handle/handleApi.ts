import { UseFetchResult } from '@/types/fetch';
import type { Terminal as XTerm } from '@xterm/xterm';

/**
 * API 실행 결과를 검증하고 에러 처리
 * @param result API 실행 결과
 * @param term 터미널
 * @param errorMessage 에러 메시지
 * @returns 검증된 데이터 또는 null (에러 발생 시)
 */
export const handleApiResult = <T>(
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

import type { SystemCommandParams } from '@/types/request';

/**
 * 명령어 파라미터를 파싱하여 username 추출
 * @param args 명령어 파라미터
 * @returns 파싱된 명령어 파라미터 (username)
 */
export const parseCommandParams = (args?: string[]): SystemCommandParams => {
  if (!args || args.length === 0) {
    return {};
  }

  return {
    username: args[0],
  };
};

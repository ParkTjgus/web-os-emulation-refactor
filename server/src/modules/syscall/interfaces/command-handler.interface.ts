export interface CommandContext {
  username: string;
  sessionId?: string;
}

// 명령어 처리의 공통 규격을 정의합니다.
export interface ICommandHandler {
  // 이 핸들러가 처리하는 명령어의 목록입니다.
  // 예: ['cd', 'pwd', 'ls']
  commands: string[];

  // 실제 명령을 실행하고 결과를 반환하는 메서드입니다.
  execute(command: string, data: string, context?: CommandContext): Promise<string>;
}

export interface CurrentDirectories {
  [userId: string]: string;
}

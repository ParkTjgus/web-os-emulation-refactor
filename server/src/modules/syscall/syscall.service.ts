import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { SyscallRequestDto } from './dto/syscall-request.dto';
import { CommandContext, ICommandHandler } from './interfaces/command-handler.interface';

import { FileSystemHandler } from './handler/file-system.handler';
import { BuiltinCommandHandler } from './handler/builtin-command.handler';

@Injectable()
export class SyscallService {
  private readonly logger = new Logger(SyscallService.name);
  // Map<명령어, 핸들러 인스턴스> 맵을 저장할 변수
  private readonly commandMap = new Map<string, ICommandHandler>();

  // 필요한 모든 핸들러를 생성자에서 주입받습니다.
  constructor(
    private readonly fileSystemHandler: FileSystemHandler,
    private readonly builtinCommandHandler: BuiltinCommandHandler,
    // 여기에 확장될 다른 핸들러를 추가합니다.
  ) {
    // 모든 핸들러를 순회하며 commandMap을 초기화합니다.
    this.registerHandlers([this.fileSystemHandler, this.builtinCommandHandler]);
  }

  private registerHandlers(handlers: ICommandHandler[]) {
    for (const handler of handlers) {
      for (const command of handler.commands) {
        if (this.commandMap.has(command)) {
          this.logger.warn(`경고: 명령어 "${command}"가 여러 핸들러에 중복 등록되었습니다.`);
        }

        this.commandMap.set(command.toLowerCase(), handler);
      }
    }
  }

  /**
   * 요청 데이터를 파싱하여 적절한 핸들러를 호출하고 결과를 반환합니다.
   */
  async executeSyscall(syscallData: SyscallRequestDto, username: string, sessionId?: string): Promise<string> {
    const command = syscallData.command.toLowerCase().trim();
    const data = syscallData.data || ''; // data가 null/undefined인 경우 빈 문자열 처리

    // 1. commandMap에서 해당 명령어를 처리할 핸들러를 찾습니다.
    const handler = this.commandMap.get(command);

    if (!handler) {
      // 명령어를 처리할 핸들러를 찾지 못한 경우
      return `Error: Unknown command "${syscallData.command}"`;
    }

    // 2. CommandContext 생성
    const context: CommandContext = { username, sessionId };

    // 3. 찾은 핸들러의 execute 메서드를 호출합니다.
    try {
      return await handler.execute(command, data, context);
    } catch (error) {
      if (error instanceof Error) {
        throw new InternalServerErrorException(`Command execution failed: ${error.message}`);
      } else {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        throw new InternalServerErrorException('syscall service 중 알 수 없는 오류 발생:', error);
      }
    }
  }
}

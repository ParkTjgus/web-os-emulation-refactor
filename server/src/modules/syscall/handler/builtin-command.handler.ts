import { Injectable } from '@nestjs/common';
import { CommandContext, ICommandHandler } from '../interfaces/command-handler.interface';

import { SystemCommandService } from '../../system-command/system-command.service';

/*
파일 시스템 제외, 부팅, 내장 명령, 터미널 제어 관련 명령어를 처리한다.
*/
@Injectable()
export class BuiltinCommandHandler implements ICommandHandler {
  constructor(private readonly systemCommandService: SystemCommandService) {}

  // 이 핸들러가 처리할 명령어 목록을 정의합니다.
  readonly commands = ['echo', 'shutdown', 'date', 'help', 'uname', 'clear'];

  // eslint-disable-next-line @typescript-eslint/require-await, @typescript-eslint/no-unused-vars
  async execute(command: string, data: string, context?: CommandContext): Promise<string> {
    switch (command.toLowerCase()) {
      case 'echo':
        return data;

      case 'shutdown':
        // 비동기적으로 restart 호출
        void this.systemCommandService.restartSystem();

        return 'restarting... you need to wait(poll) until server has booted';

      case 'date':
        return new Date().toLocaleString();

      case 'help':
        return `Available commands:
                        echo <text>   - Print text
                        date          - Show current date
                        pwd           - Print working directory
                        ls [path]     - List directory contents
                        cd <path>     - Change directory
                        cat <file>    - Display file contents
                        mkdir <dir>   - Create directory
                        rm <path>     - Remove file/directory
                        write <file>  - Write to file
                        exec <file>   - Execute program
                        clear         - Clear terminal
                        help          - Show this help
                        uname         - Show OS info
                        shutdown      - Shutdown system
                    `;

      case 'uname':
        // 커널 이름, 호스트 이름, 커널 릴리스, 커널 버전, 머신 아키텍처 등
        return 'os-web-emulation 0.1.0 web22_host 2025-11-x 0.1.0 x86_64';

      case 'clear':
        return 'CLEAR'; // FE에서 특별 처리

      default:
        return `[BuiltinCommandHandler Handler] 알 수 없는 명령어: ${command}`;
    }
  }
}

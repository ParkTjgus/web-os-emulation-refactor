import { Injectable } from '@nestjs/common';
import { ICommandHandler } from '../interfaces/command-handler.interface';

/*
파일 시스템 제외, 부팅, 내장 명령, 터미널 제어 관련 명령어를 처리한다.
*/
@Injectable()
export class BuiltinCommandHandler implements ICommandHandler {
	// 이 핸들러가 처리할 명령어 목록을 정의합니다.
	readonly commands = ['shutdown', 'date', 'help', 'uname', 'exec', 'clear'];

	async execute(command: string, data: string): Promise<string> {
		switch (command.toLowerCase()) {
			case 'shutdown':
				return 'shutdown';

			case 'date':
				return new Date().toLocaleString();

			case 'help':
				return 'help';

			case 'uname':
				return 'uname';

			case 'exec':
				return 'exec';

			case 'clear':
				return 'CLEAR'; // FE에서 특별 처리

			default:
				return `[BuiltinCommandHandler Handler] 알 수 없는 명령어: ${command}`;
		}
	}
}

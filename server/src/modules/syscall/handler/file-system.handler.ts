import { Injectable } from '@nestjs/common';
import { ICommandHandler } from '../interfaces/command-handler.interface';

@Injectable()
export class FileSystemHandler implements ICommandHandler {
	// 이 핸들러가 처리할 명령어 목록을 정의합니다.
	readonly commands = ['cd', 'pwd', 'cat', 'ls', 'mkdir', 'rm', 'write'];

	// 현재 작업 디렉토리를 임시로 저장하는 상태 (실제 앱에서는 영구 저장소 사용 권장)
	private currentDirectory: string = '/home/user';

	async execute(command: string, data: string): Promise<string> {
		switch (command.toLowerCase()) {
			case 'cd':
				// cd 디렉토리명
				// data: '디렉토리명'
				this.currentDirectory = `${this.currentDirectory}/${data}`.replace(/\/\.\//g, '/').replace(/(\/){2,}/g, '/');
				return `현재 디렉토리가 '${this.currentDirectory}'로 변경되었습니다.`;

			case 'pwd':
				// pwd
				// data: ''
				return this.currentDirectory;

			case 'cat':
				// cat [파일명]
				return '내용물';

			case 'ls':
				// ls [폴더명]
				// data: '[폴더명]' 또는 ''
				// 실제 로직: 해당 폴더의 파일 목록을 읽어옵니다.
				const dir = data || this.currentDirectory;
				return `[ls] ${dir}의 파일 목록: file1.txt, folderB, ... (구현 필요)`;

			case 'mkdir':
				// mkdir 디렉토리명
				return `[mkdir] 디렉토리 '${data}'를 생성했습니다. (구현 필요)`;

			case 'rm':
				// rm [파일 또는 디렉토리명]
				return `[rm] '${data}'를 삭제했습니다. (구현 필요)`;

			case 'write':
				// write [파일명 데이터]
				return `[write]  (구현 필요)`;

			default:
				return `[File System Handler] 알 수 없는 명령어: ${command}`;
		}
	}
}

import { Injectable } from '@nestjs/common';
import { ICommandHandler, CurrentDirectories } from '../interfaces/command-handler.interface';

import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class FileSystemHandler implements ICommandHandler {
	readonly commands = ['cd', 'pwd', 'cat', 'ls', 'mkdir', 'rm', 'write'];

	// TODO: userId는 FE가 보낸 username을 바탕으로 DB에서 id를 가져와서 하는 로직 필요
	private readonly userId: string = '550e8400-e29b-41d4-a716-446655440000';
	private readonly userFilesRoot: string = path.join(process.cwd(), 'userFiles');
	private readonly userDirectory: string = path.join(this.userFilesRoot, this.userId);
	private readonly currentDirFile: string = path.join(this.userFilesRoot, 'currentDirectories.json');
	// TODO: 다중사용자에서 currentDirectories.json가 성능상 병목이 된다면 redis로 리팩토링 가능

	/**
	 * currentDirectories.json에서 현재 디렉토리를 읽어옵니다.
	 */
	private async getCurrentDirectory(): Promise<string> {
		try {
			await fs.access(this.currentDirFile);
			const content = await fs.readFile(this.currentDirFile, 'utf-8');
			const directories: CurrentDirectories = JSON.parse(content) as CurrentDirectories;
			return directories[this.userId] || `/home/user1`;
			// TODO: user1은 다중 사용자에서 <username>으로 변경
		} catch (error) {
			console.error(`getCurrentDirectory error: ${error}`);
			// 파일이 없거나 읽기 실패 시 기본값 반환
			return `/home/user1`;
		}
	}

	/**
	 * currentDirectories.json에 현재 디렉토리를 저장합니다.
	 */
	private async saveCurrentDirectory(currentDir: string): Promise<void> {
		let directories: CurrentDirectories = {};

		try {
			await fs.access(this.currentDirFile);
			const content = await fs.readFile(this.currentDirFile, 'utf-8');
			directories = JSON.parse(content) as CurrentDirectories;
		} catch (error) {
			// 파일이 없으면 새로 생성
			console.error(`saveCurrentDirectory error: ${error}`);
			await fs.mkdir(this.userFilesRoot, { recursive: true });
		}

		directories[this.userId] = currentDir;
		await fs.writeFile(this.currentDirFile, JSON.stringify(directories, null, 2), 'utf-8');
	}

	/**
	 * 가상 경로를 실제 파일 시스템 경로로 변환합니다.
	 */
	private virtualToRealPath(virtualPath: string): string {
		// /home/<username>를 userFiles/userId로 매핑
		// TODO: user1은 다중 사용자에서 <username>으로 변경
		const relativePath = virtualPath.replace(`/home/user1`, '');
		return path.join(this.userDirectory, relativePath);
		// path.join을 사용하면 OS 호환성 문제를 직접 처리할 필요가 없어 매우 유용
	}

	/**
	 * 실제 파일 시스템 경로를 가상 경로로 변환합니다.
	 */
	private realToVirtualPath(realPath: string): string {
		const relativePath = path.relative(this.userDirectory, realPath);
		// TODO: user1은 다중 사용자에서 <username>으로 변경
		return path.posix.join(`/home/user1`, relativePath);
	}

	/**
	 * 경로를 정규화합니다.
	 */
	private normalizePath(currentDir: string, targetPath: string): string {
		let newPath: string;

		if (targetPath.startsWith('/')) {
			// 절대 경로
			newPath = targetPath;
		} else {
			// 상대 경로
			newPath = path.posix.join(currentDir, targetPath);
		}

		// 경로 정규화
		newPath = path.posix.normalize(newPath);
		// path.posix를 명시적으로 사용하면 운영 체제에 관계없이
		// **항상 POSIX 스타일(Unix, Linux, macOS 등에서 사용하는 / 구분자)**의 경로 처리 방식을 사용하도록 지정

		// 보안: 사용자 디렉토리 밖으로 나가지 못하도록 제한
		// TODO: user1은 다중 사용자에서 <username>으로 변경
		const userHome = `/home/user1`;
		if (!newPath.startsWith(userHome)) {
			// 각 사용자별로 /home/user1 이상의 부모나 다른 경로는 현재 권한을 주지 않음
			throw new Error(`해당 디렉토리나 파일은 접근 권한이 없습니다: ${newPath}`);
		}

		return newPath;
	}

	async execute(command: string, data: string): Promise<string> {
		const currentDirectory = await this.getCurrentDirectory();

		try {
			switch (command.toLowerCase()) {
				case 'cd': {
					if (!data.trim()) {
						return 'Error: cd 명령어는 디렉토리 경로가 필요합니다.';
					}

					const newVirtualPath = this.normalizePath(currentDirectory, data);
					const newRealPath = this.virtualToRealPath(newVirtualPath);

					// 디렉토리 존재 여부 확인
					try {
						const stats = await fs.stat(newRealPath);
						if (!stats.isDirectory()) {
							return `Error: '${data}'는 디렉토리가 아닙니다.`;
						}
					} catch (error) {
						console.error(`cd error: ${error}`);
						return `Error: 디렉토리 '${data}'를 찾을 수 없습니다.`;
					}

					await this.saveCurrentDirectory(newVirtualPath);
					return `현재 디렉토리가 '${newVirtualPath}'로 변경되었습니다.`;
				}

				case 'pwd': {
					return currentDirectory;
				}

				case 'cat': {
					if (!data.trim()) {
						return 'Error: cat 명령어는 파일명이 필요합니다.';
					}

					const filePath = this.normalizePath(currentDirectory, data);
					const realPath = this.virtualToRealPath(filePath);

					try {
						const content = await fs.readFile(realPath, 'utf-8');
						return content;
					} catch (error) {
						if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
							return `Error: 파일 '${data}'를 찾을 수 없습니다.`;
						}
						if ((error as NodeJS.ErrnoException).code === 'EISDIR') {
							return `Error: '${data}'는 디렉토리입니다.`;
						}
						throw error;
					}
				}

				case 'ls': {
					const targetPath = data.trim() ? this.normalizePath(currentDirectory, data) : currentDirectory;
					const realPath = this.virtualToRealPath(targetPath);

					try {
						const files = await fs.readdir(realPath, { withFileTypes: true });
						if (files.length === 0) {
							return '(빈 디렉토리)';
						}

						const fileList = files.map((file) => {
							return file.isDirectory() ? `${file.name}/` : file.name;
						});

						return fileList.join('\n');
					} catch (error) {
						if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
							return `Error: 디렉토리 '${data || currentDirectory}'를 찾을 수 없습니다.`;
						}
						throw error;
					}
				}

				case 'mkdir': {
					if (!data.trim()) {
						return 'Error: mkdir 명령어는 디렉토리명이 필요합니다.';
					}

					const newDirPath = this.normalizePath(currentDirectory, data);
					const realPath = this.virtualToRealPath(newDirPath);

					try {
						await fs.mkdir(realPath, { recursive: true });
						return `디렉토리 '${data}'를 생성했습니다.`;
					} catch (error) {
						return `Error: 디렉토리 생성 실패 - ${(error as Error).message}`;
					}
				}

				case 'rm': {
					if (!data.trim()) {
						return 'Error: rm 명령어는 파일 또는 디렉토리명이 필요합니다.';
					}

					const targetPath = this.normalizePath(currentDirectory, data);
					const realPath = this.virtualToRealPath(targetPath);

					try {
						const stats = await fs.stat(realPath);

						if (stats.isDirectory()) {
							await fs.rm(realPath, { recursive: true, force: true });
							return `디렉토리 '${data}'를 삭제했습니다.`;
						} else {
							await fs.unlink(realPath);
							return `파일 '${data}'를 삭제했습니다.`;
						}
					} catch (error) {
						if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
							return `Error: '${data}'를 찾을 수 없습니다.`;
						}
						return `Error: 삭제 실패 - ${(error as Error).message}`;
					}
				}

				case 'write': {
					// 형식: write [파일명] [내용]
					const parts = data.split(' ');
					if (parts.length < 2) {
						return 'Error: write 명령어는 "write [파일명] [내용]" 형식이 필요합니다.';
					}

					const fileName = parts[0];
					const content = parts.slice(1).join(' ');

					const filePath = this.normalizePath(currentDirectory, fileName);
					const realPath = this.virtualToRealPath(filePath);

					try {
						// 상위 디렉토리가 없으면 생성
						await fs.mkdir(path.dirname(realPath), { recursive: true });
						await fs.writeFile(realPath, content, 'utf-8');
						return `파일 '${fileName}'에 내용을 작성했습니다.`;
					} catch (error) {
						return `Error: 파일 쓰기 실패 - ${(error as Error).message}`;
					}
				}

				default:
					return `Error: 알 수 없는 명령어 - ${command}`;
			}
		} catch (error) {
			if (error instanceof Error) {
				return `Error: ${error.message}`;
			}
			return 'Error: 알 수 없는 오류가 발생했습니다.';
		}
	}
}

/*
path.normalize()는 다음과 같은 작업을 수행합니다:

1. . (현재 디렉토리) → 제거

예: /home/user/./docs → /home/user/docs

2. .. (상위 디렉토리) → 상위 경로로 이동

예: /home/user/docs/../images → /home/user/images

3. 중복된 슬래시 / → 하나로 축소

예: /home//user///docs → /home/user/docs

4. 끝 슬래시 제거 (단, 루트 제외)

예: /home/user/docs/ → /home/user/docs

5. path.posix는 POSIX 스타일 경로 (/ 기반)를 처리하기 때문에, 
Windows의 \는 무시되거나 잘못된 경로로 간주될 수 있어요.
*/

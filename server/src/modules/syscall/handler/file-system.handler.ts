import { Injectable } from '@nestjs/common';
import { CommandContext, CurrentDirectories, ICommandHandler } from '../interfaces/command-handler.interface';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import * as vm from 'node:vm';

import { FileLockService } from '../../fileSystem/services/file-lock.service';
import { SseService } from '../../common/sse/sse.service';
import { FileSystemEventDto } from '../../fileSystem/dto/file-system-event.dto';

@Injectable()
export class FileSystemHandler implements ICommandHandler {
  readonly commands = ['cd', 'pwd', 'cat', 'ls', 'mkdir', 'rm', 'write', 'exec'];

  private readonly userId: string = '550e8400-e29b-41d4-a716-446655440000';
  private readonly userFilesRoot: string = path.join(process.cwd(), 'userFiles');
  private readonly userDirectory: string = path.join(this.userFilesRoot, this.userId);
  private readonly currentDirFile: string = path.join(this.userFilesRoot, 'currentDirectories.json');

  constructor(
    private readonly fileLockService: FileLockService,
    private readonly sseService: SseService,
  ) {}

  // ────────────────────────────────
  // 디렉토리 상태 관리
  // ────────────────────────────────

  private async getCurrentDirectory(): Promise<string> {
    try {
      await fs.access(this.currentDirFile);
      const content = await fs.readFile(this.currentDirFile, 'utf-8');
      const directories: CurrentDirectories = JSON.parse(content) as CurrentDirectories;

      return directories[this.userId] || `/home/user1`;
    } catch {
      return `/home/user1`;
    }
  }

  private async saveCurrentDirectory(currentDir: string): Promise<void> {
    let directories: CurrentDirectories = {};

    try {
      await fs.access(this.currentDirFile);
      const content = await fs.readFile(this.currentDirFile, 'utf-8');
      directories = JSON.parse(content) as CurrentDirectories;
    } catch {
      await fs.mkdir(this.userFilesRoot, { recursive: true });
    }

    directories[this.userId] = currentDir;
    await fs.writeFile(this.currentDirFile, JSON.stringify(directories, null, 2), 'utf-8');
  }

  // ────────────────────────────────
  // 경로 처리
  // ────────────────────────────────
  private virtualToRealPath(virtualPath: string): string {
    const relativePath = virtualPath.replace(`/home/user1`, '');

    return path.join(this.userDirectory, relativePath);
  }

  private realToVirtualPath(realPath: string): string {
    const relativePath = path.relative(this.userDirectory, realPath);

    return path.posix.join(`/home/user1`, relativePath);
  }

  private normalizePath(currentDir: string, targetPath: string): string {
    const newPath = path.posix.normalize(
      targetPath.startsWith('/') ? targetPath : path.posix.join(currentDir, targetPath),
    );
    const userHome = `/home/user1`;

    if (!newPath.startsWith(userHome)) {
      throw new Error(`해당 디렉토리나 파일은 접근 권한이 없습니다: ${newPath}`);
    }

    return newPath;
  } // ────────────────────────────────
  // 명령어 실행 엔트리
  // ────────────────────────────────

  async execute(command: string, data: string, context?: CommandContext): Promise<string> {
    const currentDirectory = await this.getCurrentDirectory();

    try {
      switch (command.toLowerCase()) {
        case 'cd':
          return this.handleCd(currentDirectory, data, context);
        case 'pwd':
          return this.handlePwd(currentDirectory);
        case 'cat':
          return this.handleCat(currentDirectory, data);
        case 'ls':
          return this.handleLs(currentDirectory, data);
        case 'mkdir':
          return this.handleMkdir(currentDirectory, data, context);
        case 'rm':
          return this.handleRm(currentDirectory, data, context);
        case 'write':
          return this.handleWrite(currentDirectory, data, context);
        case 'exec':
          return this.handleExec(currentDirectory, data);
        default:
          return `Error: 알 수 없는 명령어 - ${command}`;
      }
    } catch (error) {
      if (error instanceof Error) {
        return `Error: ${error.message}`;
      }

      return 'Error: 알 수 없는 오류가 발생했습니다.';
    }
  } // ────────────────────────────────
  // 개별 명령어 핸들러
  // ────────────────────────────────

  private async handleCd(currentDir: string, data: string, context?: CommandContext): Promise<string> {
    if (!data.trim()) {
      return 'Error: cd 명령어는 디렉토리 경로가 필요합니다.';
    }

    let newVirtualPath: string;

    try {
      newVirtualPath = this.normalizePath(currentDir, data);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const newRealPath = this.virtualToRealPath(newVirtualPath);

    try {
      const stats = await fs.stat(newRealPath);

      if (!stats.isDirectory()) {
        return `Error: '${data}'는 디렉토리가 아닙니다.`;
      }
    } catch {
      return `Error: 디렉토리 '${data}'를 찾을 수 없습니다.`;
    }

    await this.saveCurrentDirectory(newVirtualPath);

    // SSE 이벤트 발행
    if (context?.username) {
      const event = FileSystemEventDto.dirChanged(context.username, newVirtualPath, context.sessionId);

      await this.sseService.broadcast(context.username, event, context.sessionId);
    }

    return `현재 디렉토리가 '${newVirtualPath}'로 변경되었습니다.`;
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  private async handlePwd(currentDir: string): Promise<string> {
    return currentDir;
  }

  private async handleCat(currentDir: string, data: string): Promise<string> {
    if (!data.trim()) {
      return 'Error: cat 명령어는 파일명이 필요합니다.';
    }

    let filePath: string;

    try {
      filePath = this.normalizePath(currentDir, data);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(filePath);

    try {
      return await fs.readFile(realPath, 'utf-8');
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;

      if (code === 'ENOENT') {
        return `Error: 파일 '${data}'를 찾을 수 없습니다.`;
      }

      if (code === 'EISDIR') {
        return `Error: '${data}'는 디렉토리입니다.`;
      }

      throw error;
    }
  }

  private async handleLs(currentDir: string, data: string): Promise<string> {
    let targetPath: string;

    try {
      targetPath = data.trim() ? this.normalizePath(currentDir, data) : currentDir;
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(targetPath);

    try {
      const files = await fs.readdir(realPath, { withFileTypes: true });

      if (files.length === 0) {
        return '(빈 디렉토리)';
      }

      // 대용량 디렉토리 페이지네이션: 최대 100개 파일만 반환
      const MAX_FILES = 100;
      const displayFiles = files.slice(0, MAX_FILES);
      const hasMore = files.length > MAX_FILES;

      const output = displayFiles.map((f) => (f.isDirectory() ? `${f.name}/` : f.name)).join('\n');

      if (hasMore) {
        return `${output}\n\n... (${files.length - MAX_FILES}개 파일 더 있음. 전체: ${files.length}개)`;
      }

      return output;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;

      if (code === 'ENOENT') {
        return `Error: 디렉토리 '${data || currentDir}'를 찾을 수 없습니다.`;
      }

      throw error;
    }
  }

  private async handleMkdir(currentDir: string, data: string, context?: CommandContext): Promise<string> {
    if (!data.trim()) {
      return 'Error: mkdir 명령어는 디렉토리명이 필요합니다.';
    }

    let newDirPath: string;

    try {
      newDirPath = this.normalizePath(currentDir, data);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(newDirPath);

    try {
      await fs.mkdir(realPath, { recursive: true });

      // SSE 이벤트 발행
      if (context?.username) {
        const event = FileSystemEventDto.dirCreated(
          context.username,
          {
            name: data.trim(),
            path: newDirPath,
            type: 'dir',
          },
          context.sessionId,
        );

        await this.sseService.broadcast(context.username, event, context.sessionId);
      }

      return `디렉토리 '${data}'를 생성했습니다.`;
    } catch (error) {
      return `Error: 디렉토리 생성 실패 - ${(error as Error).message}`;
    }
  }

  private async handleRm(currentDir: string, data: string, context?: CommandContext): Promise<string> {
    if (!data.trim()) {
      return 'Error: rm 명령어는 파일 또는 디렉토리명이 필요합니다.';
    }

    let targetPath: string;

    try {
      targetPath = this.normalizePath(currentDir, data);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(targetPath);

    try {
      const stats = await fs.stat(realPath);
      const isDirectory = stats.isDirectory();

      // 파일/디렉토리 삭제
      if (isDirectory) {
        await fs.rm(realPath, { recursive: true, force: true });
      } else {
        await fs.unlink(realPath);
      }

      // SSE 이벤트 발행
      if (context?.username) {
        const event = isDirectory
          ? FileSystemEventDto.dirDeleted(context.username, targetPath, context.sessionId)
          : FileSystemEventDto.fileDeleted(context.username, targetPath, context.sessionId);

        await this.sseService.broadcast(context.username, event, context.sessionId);
      }

      return isDirectory ? `디렉토리 '${data}'를 삭제했습니다.` : `파일 '${data}'를 삭제했습니다.`;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;

      if (code === 'ENOENT') {
        return `Error: '${data}'를 찾을 수 없습니다.`;
      }

      return `Error: 삭제 실패 - ${(error as Error).message}`;
    }
  }

  private async handleWrite(currentDir: string, data: string, context?: CommandContext): Promise<string> {
    const parts = data.split(' ');

    if (parts.length < 2) {
      return 'Error: write 명령어는 "write [파일명] [내용]" 형식이 필요합니다.';
    }

    const fileName = parts[0];
    const content = parts.slice(1).join(' ');

    let filePath: string;

    try {
      filePath = this.normalizePath(currentDir, fileName);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(filePath);

    // 파일 잠금 획득
    if (context?.sessionId) {
      const locked = await this.fileLockService.acquireLock(filePath, context.sessionId, context.username);

      if (!locked) {
        const remainingTime = this.fileLockService.getRemainingTime(filePath);

        return `Error: 파일이 다른 세션에 의해 잠겨있습니다.${remainingTime ? ` (잠금 만료: ${remainingTime}초 후)` : ''}`;
      }
    }

    try {
      // 파일 존재 여부 확인
      const fileExists = await fs
        .access(realPath)
        .then(() => true)
        .catch(() => false);
      const eventType = fileExists ? 'fs_file_updated' : 'fs_file_created';

      // 파일 작업 수행
      await fs.mkdir(path.dirname(realPath), { recursive: true });
      await fs.writeFile(realPath, content, 'utf-8');

      // SSE 이벤트 발행
      if (context?.username) {
        const event =
          eventType === 'fs_file_created'
            ? FileSystemEventDto.fileCreated(
                context.username,
                {
                  name: fileName,
                  path: filePath,
                  type: 'file',
                  content,
                },
                context.sessionId,
              )
            : FileSystemEventDto.fileUpdated(
                context.username,
                {
                  name: fileName,
                  path: filePath,
                  type: 'file',
                  content,
                },
                context.sessionId,
              );

        await this.sseService.broadcast(context.username, event, context.sessionId);
      }

      return `파일 '${fileName}'에 내용을 작성했습니다.`;
    } catch (error) {
      return `Error: 파일 쓰기 실패 - ${(error as Error).message}`;
    } finally {
      // 잠금 해제
      if (context?.sessionId) {
        await this.fileLockService.releaseLock(filePath, context.sessionId);
      }
    }
  }

  private async handleExec(currentDir: string, data: string): Promise<string> {
    if (!data.trim()) {
      return 'Error: exec 명령어는 실행할 .js 또는 .ejs 파일 경로가 필요합니다.';
    }

    let targetPath = data.trim();

    if (!targetPath.endsWith('.ejs') && !targetPath.endsWith('.js')) {
      targetPath += '.js'; // 기본값은 js로 주기로 함
    }

    let virtualPath: string;

    try {
      virtualPath = this.normalizePath(currentDir, targetPath);
    } catch (err) {
      return `Error: ${(err as Error).message}`;
    }

    const realPath = this.virtualToRealPath(virtualPath);

    try {
      const stat = await fs.stat(realPath);

      if (!stat.isFile()) {
        return `Error: '${data}'는 실행 가능한 파일이 아닙니다.`;
      }
    } catch {
      return `Error: '${data}' 파일을 찾을 수 없습니다.`;
    }

    let scriptContent: string;

    try {
      scriptContent = await fs.readFile(realPath, 'utf-8');
    } catch (error) {
      return `Error: 파일을 읽는 중 오류 발생 - ${(error as Error).message}`;
    }

    try {
      if (/require\s*\(|import\s+/g.test(scriptContent)) {
        // require이나 import문은 보안상 배제함
        // process, fs, os, net 등 더 나아가 시스템 자원도 접근 금지
        return 'ERROR: 해당 코드는 보안상 실행할 수 없습니다.';
      }

      const sandbox = {
        console: {
          log: (...args: unknown[]) => sandbox.output.push(args.join(' ')),
        },
        output: [] as string[],
        result: null as unknown,
        Promise, // 비동기 지원
      };

      const script = new vm.Script(scriptContent, { filename: path.basename(realPath) });
      // path.basename: Return the last portion of a path.
      const context = vm.createContext(sandbox);
      await Promise.resolve(script.runInContext(context, { timeout: 2000 }));

      if (sandbox.output.length > 0) {
        return sandbox.output.join('\n');
      }

      if (sandbox.result !== null) {
        // eslint-disable-next-line @typescript-eslint/no-base-to-string
        return typeof sandbox.result === 'object' ? JSON.stringify(sandbox.result, null, 2) : String(sandbox.result);
      }

      return '(출력 없음)';
    } catch (error) {
      return `Error: JS 실행 중 오류 발생 - ${(error as Error).message}`;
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

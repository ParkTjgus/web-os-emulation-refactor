/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-return */

import { Test, TestingModule } from '@nestjs/testing';
import { FileSystemHandler } from './file-system.handler';
import * as vm from 'vm';

import * as fs from 'fs/promises';
import * as path from 'path';

// fs 모듈을 모킹합니다
jest.mock('fs/promises');
// vm 모듈을 모킹합니다.
jest.mock('vm');

describe('FileSystemHandler', () => {
  let handler: FileSystemHandler;
  const mockUserId = '550e8400-e29b-41d4-a716-446655440000';
  const mockUserFilesRoot = path.join(process.cwd(), 'userFiles');
  const mockCurrentDirFile = path.join(mockUserFilesRoot, 'currentDirectories.json');

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FileSystemHandler],
    }).compile();

    handler = module.get<FileSystemHandler>(FileSystemHandler);

    // 모든 모킹 함수 초기화
    jest.clearAllMocks();
  });

  describe('pwd 명령어', () => {
    it('정상: 현재 디렉토리를 반환해야 합니다', async () => {
      // Given: currentDirectories.json 파일이 존재하고 정상적으로 읽힙니다
      const mockDirectories = {
        [mockUserId]: '/home/user1/documents',
      };

      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(JSON.stringify(mockDirectories));

      // When: pwd 명령어를 실행합니다
      const result = await handler.execute('pwd', '');

      // Then: 현재 디렉토리가 반환됩니다
      expect(result).toBe('/home/user1/documents');
    });

    it('정상: currentDirectories.json이 없으면 기본 디렉토리를 반환해야 합니다', async () => {
      // Given: currentDirectories.json 파일이 없습니다
      (fs.access as jest.Mock).mockRejectedValue(new Error('ENOENT'));

      // When: pwd 명령어를 실행합니다
      const result = await handler.execute('pwd', '');

      // Then: 기본 디렉토리가 반환됩니다
      expect(result).toBe('/home/user1');
    });
  });

  describe('cd 명령어', () => {
    it('정상: 디렉토리를 변경하고 저장해야 합니다', async () => {
      // Given: 현재 디렉토리가 /home/user1이고, 대상 디렉토리가 존재합니다
      const mockCurrentDirectories = {
        [mockUserId]: '/home/user1',
      };

      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify(mockCurrentDirectories)) // getCurrentDirectory
        .mockResolvedValueOnce(JSON.stringify(mockCurrentDirectories)); // saveCurrentDirectory

      (fs.stat as jest.Mock).mockResolvedValue({
        isDirectory: () => true,
      });
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      // When: cd documents 명령어를 실행합니다
      const result = await handler.execute('cd', 'documents');

      // Then: 디렉토리가 변경되고 저장됩니다
      expect(result).toBe("현재 디렉토리가 '/home/user1/documents'로 변경되었습니다.");
      expect(fs.writeFile).toHaveBeenCalledWith(
        mockCurrentDirFile,
        expect.stringContaining('/home/user1/documents'),
        'utf-8',
      );
    });

    it('에러: 빈 경로가 제공되면 에러를 반환해야 합니다', async () => {
      // Given: 빈 경로가 제공됩니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: cd 명령어를 빈 경로로 실행합니다
      const result = await handler.execute('cd', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: cd 명령어는 디렉토리 경로가 필요합니다.');
    });

    it('에러: 존재하지 않는 디렉토리로 이동하려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 대상 디렉토리가 존재하지 않습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.stat as jest.Mock).mockRejectedValue({ code: 'ENOENT' });

      // When: 존재하지 않는 디렉토리로 cd 명령어를 실행합니다
      const result = await handler.execute('cd', 'nonexistent');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe("Error: 디렉토리 'nonexistent'를 찾을 수 없습니다.");
    });

    it('에러: 파일을 디렉토리로 접근하려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 대상이 디렉토리가 아닌 파일입니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.stat as jest.Mock).mockResolvedValue({
        isDirectory: () => false,
      });

      // When: 파일에 cd 명령어를 실행합니다
      const result = await handler.execute('cd', 'file.txt');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe("Error: 'file.txt'는 디렉토리가 아닙니다.");
    });

    it('에러: 권한 밖의 디렉토리로 접근하려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 사용자 디렉토리 밖의 경로를 시도합니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: 상위 디렉토리로 나가려는 시도를 합니다
      const result = await handler.execute('cd', '../../');

      // Then: 접근 권한 에러가 반환됩니다
      expect(result).toContain('접근 권한이 없습니다');
    });
  });

  describe('ls 명령어', () => {
    it('정상: 디렉토리 목록을 반환해야 합니다', async () => {
      // Given: 디렉토리에 파일과 폴더가 있습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.readdir as jest.Mock).mockResolvedValue([
        { name: 'file1.txt', isDirectory: () => false },
        { name: 'folder1', isDirectory: () => true },
        { name: 'file2.js', isDirectory: () => false },
      ]);

      // When: ls 명령어를 실행합니다
      const result = await handler.execute('ls', '');

      // Then: 파일과 폴더 목록이 반환됩니다
      expect(result).toBe('file1.txt\nfolder1/\nfile2.js');
    });

    it('정상: 빈 디렉토리는 빈 디렉토리 메시지를 반환해야 합니다', async () => {
      // Given: 디렉토리가 비어있습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.readdir as jest.Mock).mockResolvedValue([]);

      // When: ls 명령어를 실행합니다
      const result = await handler.execute('ls', '');

      // Then: 빈 디렉토리 메시지가 반환됩니다
      expect(result).toBe('(빈 디렉토리)');
    });

    it('에러: 존재하지 않는 디렉토리에 ls를 실행하면 에러를 반환해야 합니다', async () => {
      // Given: 디렉토리가 존재하지 않습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.readdir as jest.Mock).mockRejectedValue({ code: 'ENOENT' });

      // When: 존재하지 않는 디렉토리에 ls 명령어를 실행합니다
      const result = await handler.execute('ls', 'nonexistent');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toContain("Error: 디렉토리 'nonexistent'를 찾을 수 없습니다.");
    });
  });

  describe('cat 명령어', () => {
    it('정상: 파일 내용을 읽어서 반환해야 합니다', async () => {
      // Given: 파일이 존재하고 내용이 있습니다
      const fileContent = 'Hello, World!';
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(
          JSON.stringify({
            [mockUserId]: '/home/user1',
          }),
        )
        .mockResolvedValueOnce(fileContent);

      // When: cat 명령어를 실행합니다
      const result = await handler.execute('cat', 'test.txt');

      // Then: 파일 내용이 반환됩니다
      expect(result).toBe(fileContent);
    });

    it('에러: 파일명이 제공되지 않으면 에러를 반환해야 합니다', async () => {
      // Given: 파일명이 비어있습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: cat 명령어를 빈 파일명으로 실행합니다
      const result = await handler.execute('cat', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: cat 명령어는 파일명이 필요합니다.');
    });

    it('에러: 존재하지 않는 파일을 읽으려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 파일이 존재하지 않습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(
          JSON.stringify({
            [mockUserId]: '/home/user1',
          }),
        )
        .mockRejectedValueOnce({ code: 'ENOENT' });

      // When: 존재하지 않는 파일에 cat 명령어를 실행합니다
      const result = await handler.execute('cat', 'nonexistent.txt');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe("Error: 파일 'nonexistent.txt'를 찾을 수 없습니다.");
    });

    it('에러: 디렉토리를 cat으로 읽으려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 대상이 디렉토리입니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(
          JSON.stringify({
            [mockUserId]: '/home/user1',
          }),
        )
        .mockRejectedValueOnce({ code: 'EISDIR' });

      // When: 디렉토리에 cat 명령어를 실행합니다
      const result = await handler.execute('cat', 'documents');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe("Error: 'documents'는 디렉토리입니다.");
    });
  });

  describe('mkdir 명령어', () => {
    it('정상: 디렉토리를 생성해야 합니다', async () => {
      // Given: 디렉토리 생성에 필요한 모든 조건이 충족됩니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);

      // When: mkdir 명령어를 실행합니다
      const result = await handler.execute('mkdir', 'newFolder');

      // Then: 디렉토리가 생성되고 성공 메시지가 반환됩니다
      expect(result).toBe("디렉토리 'newFolder'를 생성했습니다.");
      expect(fs.mkdir).toHaveBeenCalledWith(expect.any(String), { recursive: true });
    });

    it('에러: 디렉토리명이 제공되지 않으면 에러를 반환해야 합니다', async () => {
      // Given: 디렉토리명이 비어있습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: mkdir 명령어를 빈 디렉토리명으로 실행합니다
      const result = await handler.execute('mkdir', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: mkdir 명령어는 디렉토리명이 필요합니다.');
    });

    it('에러: 디렉토리 생성에 실패하면 에러를 반환해야 합니다', async () => {
      // Given: 디렉토리 생성이 실패합니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.mkdir as jest.Mock).mockRejectedValue(new Error('Permission denied'));

      // When: mkdir 명령어를 실행합니다
      const result = await handler.execute('mkdir', 'restrictedFolder');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: 디렉토리 생성 실패 - Permission denied');
    });
  });

  describe('rm 명령어', () => {
    it('정상: 파일을 삭제해야 합니다', async () => {
      // Given: 파일이 존재합니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.stat as jest.Mock).mockResolvedValue({
        isDirectory: () => false,
      });
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      // When: rm 명령어를 실행합니다
      const result = await handler.execute('rm', 'file.txt');

      // Then: 파일이 삭제되고 성공 메시지가 반환됩니다
      expect(result).toBe("파일 'file.txt'를 삭제했습니다.");
      expect(fs.unlink).toHaveBeenCalled();
    });

    it('정상: 디렉토리를 삭제해야 합니다', async () => {
      // Given: 디렉토리가 존재합니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.stat as jest.Mock).mockResolvedValue({
        isDirectory: () => true,
      });
      (fs.rm as jest.Mock).mockResolvedValue(undefined);

      // When: rm 명령어를 실행합니다
      const result = await handler.execute('rm', 'folder');

      // Then: 디렉토리가 삭제되고 성공 메시지가 반환됩니다
      expect(result).toBe("디렉토리 'folder'를 삭제했습니다.");
      expect(fs.rm).toHaveBeenCalledWith(expect.any(String), { recursive: true, force: true });
    });

    it('에러: 파일/디렉토리명이 제공되지 않으면 에러를 반환해야 합니다', async () => {
      // Given: 파일/디렉토리명이 비어있습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: rm 명령어를 빈 파일명으로 실행합니다
      const result = await handler.execute('rm', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: rm 명령어는 파일 또는 디렉토리명이 필요합니다.');
    });

    it('에러: 존재하지 않는 파일/디렉토리를 삭제하려고 하면 에러를 반환해야 합니다', async () => {
      // Given: 파일/디렉토리가 존재하지 않습니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.stat as jest.Mock).mockRejectedValue({ code: 'ENOENT' });

      // When: 존재하지 않는 파일에 rm 명령어를 실행합니다
      const result = await handler.execute('rm', 'nonexistent.txt');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe("Error: 'nonexistent.txt'를 찾을 수 없습니다.");
    });
  });

  describe('write 명령어', () => {
    it('정상: 파일에 내용을 작성해야 합니다', async () => {
      // Given: 파일 쓰기 조건이 충족됩니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      // When: write 명령어를 실행합니다
      const result = await handler.execute('write', 'test.txt Hello World');

      // Then: 파일이 작성되고 성공 메시지가 반환됩니다
      expect(result).toBe("파일 'test.txt'에 내용을 작성했습니다.");
      expect(fs.writeFile).toHaveBeenCalledWith(expect.any(String), 'Hello World', 'utf-8');
    });

    it('에러: 파일명과 내용이 제공되지 않으면 에러를 반환해야 합니다', async () => {
      // Given: 파일명만 제공됩니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: write 명령어를 파일명만으로 실행합니다
      const result = await handler.execute('write', 'test.txt');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: write 명령어는 "write [파일명] [내용]" 형식이 필요합니다.');
    });

    it('에러: 빈 명령어가 제공되면 에러를 반환해야 합니다', async () => {
      // Given: 빈 명령어가 제공됩니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: write 명령어를 빈 데이터로 실행합니다
      const result = await handler.execute('write', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: write 명령어는 "write [파일명] [내용]" 형식이 필요합니다.');
    });

    it('에러: 파일 쓰기에 실패하면 에러를 반환해야 합니다', async () => {
      // Given: 파일 쓰기가 실패합니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );
      (fs.mkdir as jest.Mock).mockResolvedValue(undefined);
      (fs.writeFile as jest.Mock).mockRejectedValue(new Error('Disk full'));

      // When: write 명령어를 실행합니다
      const result = await handler.execute('write', 'test.txt content');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: 파일 쓰기 실패 - Disk full');
    });
  });

  describe('exec 명령어', () => {
    it('정상: JS 코드를 sandbox에서 실행하고 출력이 없다면 출력 없음을 반환해야 합니다', async () => {
      // Given
      const scriptContent = 'const a = 1 + 2;';
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' })) // currentDir
        .mockResolvedValueOnce(scriptContent); // JS 파일 내용

      // fs.stat 모킹 추가 - 파일이 존재하고 파일 타입임을 확인
      (fs.stat as jest.Mock).mockResolvedValue({
        isFile: () => true,
        isDirectory: () => false,
      });

      // vm 모킹
      const mockRunInContext = jest.fn().mockReturnValue(undefined);
      const mockScript = {
        runInContext: mockRunInContext,
      };
      jest.spyOn(vm, 'Script').mockImplementation(() => mockScript as any);

      const mockContext = {
        console: { log: jest.fn() },
        output: [],
        result: null,
        Promise,
      };
      jest.spyOn(vm, 'createContext').mockReturnValue(mockContext as any);

      // When
      const result = await handler.execute('exec', 'test.js');

      // Then
      expect(vm.Script).toHaveBeenCalledWith(scriptContent, expect.any(Object));
      expect(vm.createContext).toHaveBeenCalled();
      expect(mockRunInContext).toHaveBeenCalled();
      expect(result).toBe('(출력 없음)');
    });

    it('정상: console.log 출력이 있는 경우 출력을 반환해야 합니다', async () => {
      // Given
      const scriptContent = 'console.log("hello world")';
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }))
        .mockResolvedValueOnce(scriptContent);

      (fs.stat as jest.Mock).mockResolvedValue({
        isFile: () => true,
        isDirectory: () => false,
      });

      // vm.createContext가 원본 sandbox 객체를 그대로 반환하도록 모킹
      jest.spyOn(vm, 'createContext').mockImplementation((sandbox: any) => sandbox);

      // runInContext가 실제로 sandbox의 console.log를 호출하도록 모킹
      const mockRunInContext = jest.fn(function (this: any, context: any) {
        // scriptContent에 있는 console.log("hello world")를 실행하는 것을 시뮬레이션
        context.console.log('hello world');

        return undefined;
      });

      jest.spyOn(vm, 'Script').mockImplementation(() => ({ runInContext: mockRunInContext }) as any);

      // When
      const result = await handler.execute('exec', 'test.js');

      // Then
      expect(result).toBe('hello world');
    });

    it('에러: 파일 경로가 제공되지 않으면 에러를 반환해야 합니다', async () => {
      // Given
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }),
      );

      // When
      const result = await handler.execute('exec', '');

      // Then
      expect(result).toBe('Error: exec 명령어는 실행할 .js 또는 .ejs 파일 경로가 필요합니다.');
    });

    it('에러: 파일이 존재하지 않으면 에러를 반환해야 합니다', async () => {
      // Given
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }),
      );
      (fs.stat as jest.Mock).mockRejectedValue({ code: 'ENOENT' });

      // When
      const result = await handler.execute('exec', 'nonexistent.js');

      // Then
      expect(result).toBe("Error: 'nonexistent.js' 파일을 찾을 수 없습니다.");
    });

    it('에러: 디렉토리를 실행하려고 하면 에러를 반환해야 합니다', async () => {
      // Given
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }),
      );
      (fs.stat as jest.Mock).mockResolvedValue({
        isFile: () => false,
        isDirectory: () => true,
      });

      // When
      const result = await handler.execute('exec', 'folder');

      // Then
      expect(result).toBe("Error: 'folder'는 실행 가능한 파일이 아닙니다.");
    });

    it('에러: require/import 문이 있는 코드는 보안상 실행 거부해야 합니다', async () => {
      // Given
      const scriptContent = 'const fs = require("fs");';
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }))
        .mockResolvedValueOnce(scriptContent);

      (fs.stat as jest.Mock).mockResolvedValue({
        isFile: () => true,
        isDirectory: () => false,
      });

      // When
      const result = await handler.execute('exec', 'malicious.js');

      // Then
      expect(result).toBe('ERROR: 해당 코드는 보안상 실행할 수 없습니다.');
    });

    it('에러: 실행 중 예외 발생 시 에러 메시지를 반환해야 합니다', async () => {
      // Given
      const invalidJs = 'throw new Error("Runtime error")';
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify({ '550e8400-e29b-41d4-a716-446655440000': '/home/user1' }))
        .mockResolvedValueOnce(invalidJs);

      (fs.stat as jest.Mock).mockResolvedValue({
        isFile: () => true,
        isDirectory: () => false,
      });

      // vm.Script 생성자에서 에러를 던지도록 설정
      jest.spyOn(vm, 'Script').mockImplementation(() => {
        throw new Error('Runtime error');
      });

      // When
      const result = await handler.execute('exec', 'error.js');

      // Then
      expect(result).toBe('Error: JS 실행 중 오류 발생 - Runtime error');
    });
  });

  describe('알 수 없는 명령어', () => {
    it('에러: 지원하지 않는 명령어는 에러를 반환해야 합니다', async () => {
      // Given: 지원하지 않는 명령어입니다
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(
        JSON.stringify({
          [mockUserId]: '/home/user1',
        }),
      );

      // When: 지원하지 않는 명령어를 실행합니다
      const result = await handler.execute('unknown', '');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: 알 수 없는 명령어 - unknown');
    });
  });
});

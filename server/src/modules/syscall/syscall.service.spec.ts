/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/unbound-method */

import { Test, TestingModule } from '@nestjs/testing';
import { InternalServerErrorException } from '@nestjs/common';
import { SyscallService } from './syscall.service';
import { FileSystemHandler } from './handler/file-system.handler';
import { BuiltinCommandHandler } from './handler/builtin-command.handler';
import { SyscallRequestDto } from './dto/syscall-request.dto';

describe('SyscallService', () => {
  let service: SyscallService;
  let fileSystemHandler: jest.Mocked<FileSystemHandler>;
  let builtinCommandHandler: jest.Mocked<BuiltinCommandHandler>;

  beforeEach(async () => {
    // Mock 핸들러 생성
    const mockFileSystemHandler = {
      commands: ['cd', 'pwd', 'cat', 'ls', 'mkdir', 'rm', 'write'],
      execute: jest.fn(),
    };

    const mockBuiltinCommandHandler = {
      commands: ['echo', 'clear', 'help'],
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyscallService,
        {
          provide: FileSystemHandler,
          useValue: mockFileSystemHandler,
        },
        {
          provide: BuiltinCommandHandler,
          useValue: mockBuiltinCommandHandler,
        },
      ],
    }).compile();

    service = module.get<SyscallService>(SyscallService);
    fileSystemHandler = module.get(FileSystemHandler);
    builtinCommandHandler = module.get(BuiltinCommandHandler);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('서비스 초기화', () => {
    it('정상: 서비스가 정의되어야 합니다', () => {
      expect(service).toBeDefined();
    });

    it('정상: 모든 핸들러가 정상적으로 등록되어야 합니다', () => {
      // Given/When: 서비스가 초기화됩니다 (beforeEach에서 수행됨)
      // Then: commandMap에 모든 명령어가 등록되어야 합니다
      // 이는 내부 구현 테스트이므로 실제 명령어 실행으로 검증합니다
      expect(service).toBeDefined();
    });
  });

  describe('executeSyscall - FileSystemHandler 명령어', () => {
    it('정상: pwd 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: pwd 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'pwd',
        data: '',
      };
      const expectedResult = '/home/user1';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('pwd', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });

    it('정상: cd 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: cd 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'cd',
        data: 'documents',
      };
      const expectedResult = "현재 디렉토리가 '/home/user1/documents'로 변경되었습니다.";
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('cd', 'documents', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: ls 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: ls 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'ls',
        data: '',
      };
      const expectedResult = 'file1.txt\nfolder1/\nfile2.js';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('ls', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });

    it('정상: cat 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: cat 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'cat',
        data: 'test.txt',
      };
      const expectedResult = 'Hello, World!';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('cat', 'test.txt', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: mkdir 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: mkdir 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'mkdir',
        data: 'newFolder',
      };
      const expectedResult = "디렉토리 'newFolder'를 생성했습니다.";
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('mkdir', 'newFolder', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: rm 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: rm 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'rm',
        data: 'file.txt',
      };
      const expectedResult = "파일 'file.txt'를 삭제했습니다.";
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('rm', 'file.txt', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: write 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: write 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'write',
        data: 'test.txt Hello World',
      };
      const expectedResult = "파일 'test.txt'에 내용을 작성했습니다.";
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: FileSystemHandler의 execute가 호출되고 결과가 반환됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('write', 'test.txt Hello World', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });
  });

  describe('executeSyscall - BuiltinCommandHandler 명령어', () => {
    it('정상: echo 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: echo 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'echo',
        data: 'Hello',
      };
      const expectedResult = 'Hello';
      builtinCommandHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: BuiltinCommandHandler의 execute가 호출되고 결과가 반환됩니다
      expect(builtinCommandHandler.execute).toHaveBeenCalledWith('echo', 'Hello', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: clear 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: clear 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'clear',
        data: '',
      };
      const expectedResult = 'CLEAR'; // clear 명령어 예상 결과
      builtinCommandHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: BuiltinCommandHandler의 execute가 호출되고 결과가 반환됩니다
      expect(builtinCommandHandler.execute).toHaveBeenCalledWith('clear', '', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });

    it('정상: help 명령어를 올바르게 실행해야 합니다', async () => {
      // Given: help 명령어 요청 데이터와 예상 결과
      const request: SyscallRequestDto = {
        command: 'help',
        data: '',
      };
      const expectedResult = '사용 가능한 명령어: cd, pwd, ls, ...';
      builtinCommandHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: BuiltinCommandHandler의 execute가 호출되고 결과가 반환됩니다
      expect(builtinCommandHandler.execute).toHaveBeenCalledWith('help', '', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });
  });

  describe('executeSyscall - 대소문자 처리', () => {
    it('정상: 대문자 명령어를 소문자로 변환하여 실행해야 합니다', async () => {
      // Given: 대문자 명령어 요청 데이터
      const request: SyscallRequestDto = {
        command: 'PWD',
        data: '',
      };
      const expectedResult = '/home/user1';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 소문자로 변환된 명령어로 execute가 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('pwd', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });

    it('정상: 혼합 대소문자 명령어를 소문자로 변환하여 실행해야 합니다', async () => {
      // Given: 혼합 대소문자 명령어 요청 데이터
      const request: SyscallRequestDto = {
        command: 'CaT',
        data: 'test.txt',
      };
      const expectedResult = 'File content';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 소문자로 변환된 명령어로 execute가 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('cat', 'test.txt', {
        username: 'user1',
        sessionId: undefined,
      });
      expect(result).toBe(expectedResult);
    });
  });

  describe('executeSyscall - 공백 처리', () => {
    it('정상: 명령어 앞뒤 공백을 제거하여 실행해야 합니다', async () => {
      // Given: 공백이 포함된 명령어 요청 데이터
      const request: SyscallRequestDto = {
        command: '  pwd  ',
        data: '',
      };
      const expectedResult = '/home/user1';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 공백이 제거된 명령어로 execute가 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('pwd', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });

    it('정상: data가 null인 경우 빈 문자열로 처리해야 합니다', async () => {
      // Given: data가 null인 요청 데이터
      const request: SyscallRequestDto = {
        command: 'pwd',
        data: null as any,
      };
      const expectedResult = '/home/user1';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 빈 문자열로 execute가 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('pwd', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });

    it('정상: data가 undefined인 경우 빈 문자열로 처리해야 합니다', async () => {
      // Given: data가 undefined인 요청 데이터
      const request: SyscallRequestDto = {
        command: 'pwd',
        data: undefined as any,
      };
      const expectedResult = '/home/user1';
      fileSystemHandler.execute.mockResolvedValue(expectedResult);

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 빈 문자열로 execute가 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledWith('pwd', '', { username: 'user1', sessionId: undefined });
      expect(result).toBe(expectedResult);
    });
  });

  describe('executeSyscall - 에러 케이스', () => {
    it('에러: 알 수 없는 명령어는 에러 메시지를 반환해야 합니다', async () => {
      // Given: 등록되지 않은 명령어 요청 데이터
      const request: SyscallRequestDto = {
        command: 'unknown',
        data: '',
      };

      // When: executeSyscall을 호출합니다
      const result = await service.executeSyscall(request, 'user1');

      // Then: 에러 메시지가 반환됩니다
      expect(result).toBe('Error: Unknown command "unknown"');
      expect(fileSystemHandler.execute).not.toHaveBeenCalled();
      expect(builtinCommandHandler.execute).not.toHaveBeenCalled();
    });

    it('에러: 핸들러에서 Error가 발생하면 InternalServerErrorException을 던져야 합니다', async () => {
      // Given: 핸들러에서 Error가 발생하는 요청 데이터
      const request: SyscallRequestDto = {
        command: 'pwd',
        data: '',
      };
      const errorMessage = 'File system error';
      fileSystemHandler.execute.mockRejectedValue(new Error(errorMessage));

      // When/Then: executeSyscall을 호출하면 InternalServerErrorException이 발생합니다
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow(InternalServerErrorException);
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow(
        `Command execution failed: ${errorMessage}`,
      );
    });

    it('에러: 핸들러에서 알 수 없는 에러가 발생하면 InternalServerErrorException을 던져야 합니다', async () => {
      // Given: 핸들러에서 알 수 없는 타입의 에러가 발생하는 요청 데이터
      const request: SyscallRequestDto = {
        command: 'pwd',
        data: '',
      };
      fileSystemHandler.execute.mockRejectedValue('Unknown error type');

      // When/Then: executeSyscall을 호출하면 InternalServerErrorException이 발생합니다
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow(InternalServerErrorException);
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow(
        'syscall service 중 알 수 없는 오류 발생:',
      );
    });

    it('에러: 핸들러가 런타임 에러를 던지면 InternalServerErrorException으로 변환해야 합니다', async () => {
      // Given: 런타임 에러를 발생시키는 요청
      const request: SyscallRequestDto = {
        command: 'cd',
        data: '/invalid/path',
      };
      const runtimeError = new Error('Access denied');
      fileSystemHandler.execute.mockRejectedValue(runtimeError);

      // When/Then: InternalServerErrorException으로 변환되어야 합니다
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow(InternalServerErrorException);
      await expect(service.executeSyscall(request, 'user1')).rejects.toThrow('Command execution failed: Access denied');
    });
  });

  describe('명령어 라우팅', () => {
    it('정상: FileSystemHandler 명령어는 FileSystemHandler로 라우팅해야 합니다', async () => {
      // Given: FileSystemHandler가 처리할 명령어들
      const fileSystemCommands = ['cd', 'pwd', 'cat', 'ls', 'mkdir', 'rm', 'write'];
      fileSystemHandler.execute.mockResolvedValue('success');

      // When: 각 명령어를 실행합니다
      for (const command of fileSystemCommands) {
        await service.executeSyscall({ command, data: 'test' }, 'user1');
      }

      // Then: FileSystemHandler의 execute가 각 명령어마다 호출됩니다
      expect(fileSystemHandler.execute).toHaveBeenCalledTimes(fileSystemCommands.length);
      expect(builtinCommandHandler.execute).not.toHaveBeenCalled();
    });

    it('정상: BuiltinCommandHandler 명령어는 BuiltinCommandHandler로 라우팅해야 합니다', async () => {
      // Given: BuiltinCommandHandler가 처리할 명령어들
      const builtinCommands = ['echo', 'clear', 'help'];
      builtinCommandHandler.execute.mockResolvedValue('success');

      // When: 각 명령어를 실행합니다
      for (const command of builtinCommands) {
        await service.executeSyscall({ command, data: 'test' }, 'user1');
      }

      // Then: BuiltinCommandHandler의 execute가 각 명령어마다 호출됩니다
      expect(builtinCommandHandler.execute).toHaveBeenCalledTimes(builtinCommands.length);
      expect(fileSystemHandler.execute).not.toHaveBeenCalled();
    });
  });
});

/*
this 컨텍스트와 @typescript-eslint/unbound-method

이 오류는 @typescript-eslint/unbound-method라는 ESLint 규칙 때문에 발생합니다.
이 규칙이 왜 이런 경고를 보내는지 이해하려면 
this가 어떻게 작동하는지 알아야 합니다.

핵심: 자바스크립트에서 클래스 메서드(함수)가 어떻게 호출되느냐에 따라 
함수 내부의 this 값이 달라집니다.

정상 호출: myObject.myMethod()처럼 객체와 함께 호출하면, 
myMethod 안의 this는 myObject가 됩니다.

분리된 호출 (Unbound): 함수를 다른 변수에 할당하거나 콜백으로 전달하면
(setTimeout(myObject.myMethod, 1000)), 나중에 이 함수가 호출될 때 this는 
myObject가 아니라 undefined (strict mode)나 전역 객체가 됩니다.

ESLint 규칙은 코드에서 메서드가 객체로부터 분리될 가능성이 있는 
모든 지점을 찾아 경고합니다.

우리는 jest.fn()으로 만들어진 모의(Mock) 함수를 사용하고 있고, 
expect(...).toHaveBeenCalledWith 구문이 this를 문제 삼지 않는다는 것을
알고 있습니다.

따라서 FILE상단에 주석을 통해 경고를 해제시켰습니다.
*/

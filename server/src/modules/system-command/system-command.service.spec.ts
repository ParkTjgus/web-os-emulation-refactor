import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ObjectLiteral, Repository } from 'typeorm'; // ObjectLiteral 임포트 위치 정리
import { SystemCommandService } from './system-command.service';
import { SystemStatus } from '@entities/system-status.entity';
import { Process } from '@entities/process.entity';
import { User } from '@entities/user.entity';

// 💡 1. 기대 결과 인터페이스 정의
interface CommandResponse {
  status: number;
  message: string;
  timestamp: Date;
}

type MockRepository<T extends ObjectLiteral> = Partial<Record<keyof Repository<T>, jest.Mock>>;

describe('SystemCommandService', () => {
  let service: SystemCommandService;
  let systemStatusRepo: MockRepository<SystemStatus>;
  let processRepo: MockRepository<Process>;
  let userRepo: MockRepository<User>;

  beforeEach(async () => {
    const mockSystemStatusRepo: MockRepository<SystemStatus> = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const mockProcessRepo: MockRepository<Process> = {
      find: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };

    const mockUserRepo: MockRepository<User> = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SystemCommandService,
        {
          provide: getRepositoryToken(SystemStatus),
          useValue: mockSystemStatusRepo,
        },
        {
          provide: getRepositoryToken(Process),
          useValue: mockProcessRepo,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepo,
        },
      ],
    }).compile();

    service = module.get<SystemCommandService>(SystemCommandService);
    systemStatusRepo = module.get(getRepositoryToken(SystemStatus));
    processRepo = module.get(getRepositoryToken(Process));
    userRepo = module.get(getRepositoryToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('bootSystem', () => {
    it('시스템 상태가 존재하지 않으면 새로운 상태를 생성하고 부팅해야 함', async () => {
      const newStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: false,
        isFileSystemMounted: false,
        isNetworkOnline: false,
        isUserSessionActive: false,
        lastEvent: '',
        kernelInfo: undefined,
      };

      const savedStatus: Partial<SystemStatus> = {
        ...newStatus,
        isBooted: true,
        isFileSystemMounted: true,
        isNetworkOnline: true,
        isUserSessionActive: true,
        lastEvent: 'boot',
        kernelInfo: {
          version: '0.1.0-sim',
          uptime: 0,
          loadAvg: [0, 0, 0],
        },
      };

      systemStatusRepo.findOne?.mockResolvedValue(null);
      systemStatusRepo.create?.mockReturnValue(newStatus as SystemStatus);
      systemStatusRepo.save?.mockResolvedValue(savedStatus as SystemStatus);

      const result = await service.bootSystem();

      expect(systemStatusRepo.findOne).toHaveBeenCalledWith({ where: {} });
      expect(systemStatusRepo.create).toHaveBeenCalled();
      expect(systemStatusRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          isBooted: true,
          isFileSystemMounted: true,
          isNetworkOnline: true,
          isUserSessionActive: true,
          lastEvent: 'boot',
          kernelInfo: {
            version: '0.1.0-sim',
            uptime: 0,
            loadAvg: [0, 0, 0],
          },
        }),
      );

      expect(result).toEqual({
        status: 200,
        message: 'System booted successfully.',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        timestamp: expect.any(Date),
      } as CommandResponse); // 💡 타입 단언 적용
    });

    it('시스템 상태가 이미 존재하면 기존 상태를 업데이트하고 부팅해야 함', async () => {
      const existingStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: false,
        isFileSystemMounted: false,
        isNetworkOnline: false,
        isUserSessionActive: false,
        lastEvent: 'shutdown',
        kernelInfo: undefined,
      };

      systemStatusRepo.findOne?.mockResolvedValue(existingStatus as SystemStatus);
      systemStatusRepo.save?.mockResolvedValue({
        ...existingStatus,
        isBooted: true,
      } as SystemStatus);

      const result = await service.bootSystem();

      expect(systemStatusRepo.findOne).toHaveBeenCalledWith({ where: {} });
      expect(systemStatusRepo.create).not.toHaveBeenCalled();
      expect(systemStatusRepo.save).toHaveBeenCalled();

      expect(result).toEqual({
        status: 200,
        message: 'System booted successfully.',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        timestamp: expect.any(Date),
      } as CommandResponse); // 💡 타입 단언 적용
    });

    it('커널 정보가 올바르게 설정되어야 함', async () => {
      const status: Partial<SystemStatus> = {
        id: '1',
        isBooted: false,
      };

      systemStatusRepo.findOne?.mockResolvedValue(status as SystemStatus);
      systemStatusRepo.save?.mockImplementation((entity: SystemStatus) => Promise.resolve(entity));

      await service.bootSystem();

      const mockCalls = systemStatusRepo.save?.mock.calls;
      const firstCall = mockCalls?.[0] as unknown[];
      const saveCall = firstCall?.[0] as SystemStatus;
      expect(saveCall.kernelInfo).toEqual({
        version: '0.1.0-sim',
        uptime: 0,
        loadAvg: [0, 0, 0],
      });
    });
  });

  // --- shutdownSystem 테스트는 CommandResponse 타입 단언만 추가됩니다 ---
  describe('shutdownSystem', () => {
    it('시스템이 부팅되지 않았으면 HttpException을 발생시켜야 함', async () => {
      const notBootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: false,
      };

      systemStatusRepo.findOne?.mockResolvedValue(notBootedStatus as SystemStatus);

      await expect(service.shutdownSystem()).rejects.toThrow(HttpException);
      await expect(service.shutdownSystem()).rejects.toThrow('System not booted');
    });

    it('시스템 상태가 존재하지 않으면 HttpException을 발생시켜야 함', async () => {
      systemStatusRepo.findOne?.mockResolvedValue(null);

      await expect(service.shutdownSystem()).rejects.toThrow(
        new HttpException('System not booted', HttpStatus.BAD_REQUEST),
      );
    });

    it('username 없이 호출하면 시스템을 종료해야 함', async () => {
      const bootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: true,
        isFileSystemMounted: true,
        isNetworkOnline: true,
        isUserSessionActive: true,
        activeProcesses: 5,
        activeWindows: 3,
        lastEvent: 'boot',
      };

      systemStatusRepo.findOne?.mockResolvedValue(bootedStatus as SystemStatus);
      systemStatusRepo.save?.mockResolvedValue({
        ...bootedStatus,
        isBooted: false,
      } as SystemStatus);

      const result = await service.shutdownSystem();

      expect(systemStatusRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          isBooted: false,
          isFileSystemMounted: false,
          isNetworkOnline: false,
          isUserSessionActive: false,
          activeProcesses: 0,
          activeWindows: 0,
          lastEvent: 'shutdown',
        }),
      );

      expect(result).toEqual({
        status: 200,
        message: 'System shutdown successfully.',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        timestamp: expect.any(Date),
      } as CommandResponse); // 💡 타입 단언 적용

      expect(userRepo.findOne).not.toHaveBeenCalled();
      expect(processRepo.find).not.toHaveBeenCalled();
    });

    it('username이 제공되고 사용자가 존재하면 해당 사용자의 프로세스를 종료해야 함', async () => {
      const bootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: true,
        activeProcesses: 3,
        activeWindows: 2,
      };

      const user: Partial<User> = {
        id: 'user-123',
        username: 'testuser',
      };

      const processes: Partial<Process>[] = [
        {
          id: 'proc-1',
          pid: 100,
          status: 'running',
          // owner: user as User, // owner 필드는 User 엔티티를 참조해야 하지만, 테스트 목적상 간단히 user 객체를 mock으로 사용합니다.
        },
        {
          id: 'proc-2',
          pid: 200,
          status: 'running',
          // owner: user as User,
        },
      ];

      systemStatusRepo.findOne?.mockResolvedValue(bootedStatus as SystemStatus);
      userRepo.findOne?.mockResolvedValue(user as User);
      processRepo.find?.mockResolvedValue(processes as Process[]);
      processRepo.save?.mockImplementation((entity: Process) => Promise.resolve(entity));
      processRepo.remove?.mockResolvedValue(undefined as never);
      systemStatusRepo.save?.mockResolvedValue({
        ...bootedStatus,
        isBooted: false,
      } as SystemStatus);

      const result = await service.shutdownSystem('testuser');

      expect(userRepo.findOne).toHaveBeenCalledWith({
        where: { username: 'testuser' },
      });

      expect(processRepo.find).toHaveBeenCalledWith({
        where: { owner: { id: 'user-123' } },
      });

      expect(processRepo.save).toHaveBeenCalledTimes(2);
      expect(processRepo.remove).toHaveBeenCalledTimes(2);

      const processMockCalls = processRepo.save?.mock.calls;
      const processFirstCall = processMockCalls?.[0] as unknown[];
      const firstSaveCall = processFirstCall?.[0] as Process;
      expect(firstSaveCall.status).toBe('stopped');

      expect(result).toEqual({
        status: 200,
        message: 'System shutdown successfully.',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        timestamp: expect.any(Date),
      } as CommandResponse); // 💡 타입 단언 적용
    });

    it('username이 제공되었지만 사용자가 존재하지 않으면 프로세스 종료를 건너뛰어야 함', async () => {
      const bootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: true,
      };

      systemStatusRepo.findOne?.mockResolvedValue(bootedStatus as SystemStatus);
      userRepo.findOne?.mockResolvedValue(null);
      systemStatusRepo.save?.mockResolvedValue({
        ...bootedStatus,
        isBooted: false,
      } as SystemStatus);

      await service.shutdownSystem('nonexistent');

      expect(userRepo.findOne).toHaveBeenCalledWith({
        where: { username: 'nonexistent' },
      });
      expect(processRepo.find).not.toHaveBeenCalled();
      expect(processRepo.save).not.toHaveBeenCalled();
      expect(processRepo.remove).not.toHaveBeenCalled();
    });

    it('프로세스가 없는 사용자의 경우에도 정상적으로 종료되어야 함', async () => {
      const bootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: true,
      };

      const user: Partial<User> = {
        id: 'user-456',
        username: 'emptyuser',
      };

      systemStatusRepo.findOne?.mockResolvedValue(bootedStatus as SystemStatus);
      userRepo.findOne?.mockResolvedValue(user as User);
      processRepo.find?.mockResolvedValue([]);
      systemStatusRepo.save?.mockResolvedValue({
        ...bootedStatus,
        isBooted: false,
      } as SystemStatus);

      const result = await service.shutdownSystem('emptyuser');

      expect(processRepo.find).toHaveBeenCalledWith({
        where: { owner: { id: 'user-456' } },
      });
      expect(processRepo.save).not.toHaveBeenCalled();
      expect(processRepo.remove).not.toHaveBeenCalled();

      expect(result).toEqual({
        status: 200,
        message: 'System shutdown successfully.',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        timestamp: expect.any(Date),
      } as CommandResponse); // 💡 타입 단언 적용
    });

    it('모든 시스템 상태 플래그가 false로 설정되어야 함', async () => {
      const bootedStatus: Partial<SystemStatus> = {
        id: '1',
        isBooted: true,
        isFileSystemMounted: true,
        isNetworkOnline: true,
        isUserSessionActive: true,
        activeProcesses: 10,
        activeWindows: 5,
      };

      systemStatusRepo.findOne?.mockResolvedValue(bootedStatus as SystemStatus);
      systemStatusRepo.save?.mockImplementation((entity: SystemStatus) => Promise.resolve(entity));

      await service.shutdownSystem();

      const mockCalls = systemStatusRepo.save?.mock.calls;
      const firstCall = mockCalls?.[0] as unknown[];
      const saveCall = firstCall?.[0] as SystemStatus;
      expect(saveCall.isBooted).toBe(false);
      expect(saveCall.isFileSystemMounted).toBe(false);
      expect(saveCall.isNetworkOnline).toBe(false);
      expect(saveCall.isUserSessionActive).toBe(false);
      expect(saveCall.activeProcesses).toBe(0);
      expect(saveCall.activeWindows).toBe(0);
      expect(saveCall.lastEvent).toBe('shutdown');
    });
  });
});

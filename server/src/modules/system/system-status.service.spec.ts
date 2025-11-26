import { SystemStatusService } from '@modules/system/system-status.service';
import { SystemStatus } from '@entities/system-status.entity';

describe('SystemStatusService 테스트', () => {
  let service: SystemStatusService;

  const mockRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  const mockSystemStatus: SystemStatus = {
    id: 'test-id',
    isBooted: false,
    isFileSystemMounted: false,
    isNetworkOnline: false,
    isUserSessionActive: false,
    activeProcesses: 0,
    activeWindows: 0,
    lastEvent: 'init',
    kernelInfo: undefined,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    service = new SystemStatusService(mockRepository as any);
  });

  test('SystemStatusService가 정의되어 있어야 한다.', () => {
    expect(service).toBeDefined();
  });

  describe('getStatus() 메서드는', () => {
    test('SystemStatus를 조회해야 한다.', async () => {
      // given: SystemStatus 레코드가 있는 경우
      mockRepository.findOne.mockResolvedValue(mockSystemStatus);

      // when: getStatus()를 호출하면
      const result = await service.getStatus();

      // then: 레코드를 반환해야 한다
      expect(result).toEqual(mockSystemStatus);
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: {} });
    });

    test('레코드가 없으면 null을 반환해야 한다.', async () => {
      // given: SystemStatus 레코드가 없는 경우
      mockRepository.findOne.mockResolvedValue(null);

      // when: getStatus()를 호출하면
      const result = await service.getStatus();

      // then: null을 반환해야 한다
      expect(result).toBeNull();
      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: {} });
    });
  });

  describe('initializeSystemStatus() 메서드는', () => {
    test('레코드가 없으면 초기값으로 생성해야 한다.', async () => {
      // given: SystemStatus 레코드가 없는 경우
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.save.mockResolvedValue(mockSystemStatus);

      // when: initializeSystemStatus()를 호출하면
      const result = await service.initializeSystemStatus();

      // then: 초기값으로 레코드를 생성하고 반환해야 한다
      expect(mockRepository.findOne).toHaveBeenCalled();
      expect(mockRepository.save).toHaveBeenCalledWith({
        isBooted: false,
        isFileSystemMounted: false,
        isNetworkOnline: false,
        isUserSessionActive: false,
        activeProcesses: 0,
        activeWindows: 0,
        lastEvent: 'init',
      });
      expect(result).toEqual(mockSystemStatus);
    });

    test('레코드가 있으면 기존 레코드를 반환해야 한다.', async () => {
      // given: SystemStatus 레코드가 이미 존재하는 경우
      mockRepository.findOne.mockResolvedValue(mockSystemStatus);

      // when: initializeSystemStatus()를 호출하면
      const result = await service.initializeSystemStatus();

      // then: 기존 레코드를 반환하고 save는 호출되지 않아야 한다
      expect(mockRepository.findOne).toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(result).toEqual(mockSystemStatus);
    });
  });

  describe('updatePartial() 메서드는', () => {
    test('정상적으로 부분 업데이트해야 함', async () => {
      // given: SystemStatus가 초기화되어 있고, 업데이트할 데이터가 있는 경우
      const updatedStatus: SystemStatus = {
        ...mockSystemStatus,
        isBooted: true,
        lastEvent: 'booted',
      };

      mockRepository.findOne
        .mockResolvedValueOnce(mockSystemStatus) // 첫 번째 호출: getStatus()
        .mockResolvedValueOnce(updatedStatus); // 두 번째 호출: getStatus() (업데이트 후)
      mockRepository.update.mockResolvedValue(undefined);

      const update = { isBooted: true, lastEvent: 'booted' };

      // when: updatePartial()을 호출하면
      const result = await service.updatePartial(update);

      // then: SystemStatus가 업데이트되고 반환되어야 한다
      expect(mockRepository.findOne).toHaveBeenCalledTimes(2);
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, update);
      expect(result).toEqual(updatedStatus);
    });

    test('초기화되지 않은 경우 에러를 발생시켜야 한다.', async () => {
      // given: SystemStatus가 초기화되지 않은 경우
      mockRepository.findOne.mockResolvedValue(null);

      // when: updatePartial()을 호출하면
      // then: 에러가 발생해야 하고 update는 호출되지 않아야 한다
      await expect(service.updatePartial({ isBooted: true })).rejects.toThrow('SystemStatus가 초기화되지 않았습니다.');

      expect(mockRepository.update).not.toHaveBeenCalled();
    });

    test('업데이트 후 레코드를 찾을 수 없으면 에러를 발생시켜야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있지만, 업데이트 후 레코드를 찾을 수 없는 경우
      mockRepository.findOne
        .mockResolvedValueOnce(mockSystemStatus) // 첫 번째 호출: getStatus()
        .mockResolvedValueOnce(null); // 두 번째 호출: getStatus() (업데이트 후)
      mockRepository.update.mockResolvedValue(undefined);

      // when: updatePartial()을 호출하면
      // then: 에러가 발생해야 한다
      await expect(service.updatePartial({ isBooted: true })).rejects.toThrow(
        'SystemStatus가 업데이트되지 않았습니다.',
      );

      expect(mockRepository.update).toHaveBeenCalled();
    });
  });

  describe('setBooted() 메서드는', () => {
    test('부팅 상태를 true로 설정하고 커널 정보를 초기화해야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있고, 부팅 후 상태가 있는 경우
      const bootedStatus: SystemStatus = {
        ...mockSystemStatus,
        isBooted: true,
        lastEvent: 'booted',
        kernelInfo: {
          version: '0.1.0',
          uptime: 0,
          loadAvg: [0.0, 0.0, 0.0],
        },
      };

      mockRepository.findOne.mockResolvedValueOnce(mockSystemStatus).mockResolvedValueOnce(bootedStatus);
      mockRepository.update.mockResolvedValue(undefined);

      // when: setBooted()를 호출하면
      const result = await service.setBooted();

      // then: 부팅 상태가 true로 설정되고 커널 정보가 초기화되어야 한다
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, {
        isBooted: true,
        lastEvent: 'booted',
        kernelInfo: {
          version: '0.1.0',
          uptime: 0,
          loadAvg: [0.0, 0.0, 0.0],
        },
      });
      expect(result.isBooted).toBe(true);
      expect(result.lastEvent).toBe('booted');
      expect(result.kernelInfo).toEqual({
        version: '0.1.0',
        uptime: 0,
        loadAvg: [0.0, 0.0, 0.0],
      });
    });
  });

  describe('setMounted() 메서드는', () => {
    test('파일시스템 마운트 상태를 true로 설정해야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있고, 마운트 후 상태가 있는 경우
      const mountedStatus: SystemStatus = {
        ...mockSystemStatus,
        isFileSystemMounted: true,
        lastEvent: 'mount',
      };

      mockRepository.findOne.mockResolvedValueOnce(mockSystemStatus).mockResolvedValueOnce(mountedStatus);
      mockRepository.update.mockResolvedValue(undefined);

      // when: setMounted()를 호출하면
      const result = await service.setMounted();

      // then: 파일시스템 마운트 상태가 true로 설정되어야 한다
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, {
        isFileSystemMounted: true,
        lastEvent: 'mount',
      });
      expect(result.isFileSystemMounted).toBe(true);
      expect(result.lastEvent).toBe('mount');
    });
  });

  describe('setNetworkOnline() 메서드는', () => {
    test('네트워크 온라인 상태를 true로 설정해야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있고, 네트워크 온라인 후 상태가 있는 경우
      const networkOnlineStatus: SystemStatus = {
        ...mockSystemStatus,
        isNetworkOnline: true,
        lastEvent: 'network-online',
      };

      mockRepository.findOne.mockResolvedValueOnce(mockSystemStatus).mockResolvedValueOnce(networkOnlineStatus);
      mockRepository.update.mockResolvedValue(undefined);

      // when: setNetworkOnline()를 호출하면
      const result = await service.setNetworkOnline();

      // then: 네트워크 온라인 상태가 true로 설정되어야 한다
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, {
        isNetworkOnline: true,
        lastEvent: 'network-online',
      });
      expect(result.isNetworkOnline).toBe(true);
      expect(result.lastEvent).toBe('network-online');
    });
  });

  describe('setUserSessionActive() 메서드는', () => {
    test('세션 활성 상태를 true로 설정하면 로그인 상태로 설정해야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있고, 로그인 후 상태가 있는 경우
      const loginStatus: SystemStatus = {
        ...mockSystemStatus,
        isUserSessionActive: true,
        lastEvent: 'user-login',
      };

      mockRepository.findOne.mockResolvedValueOnce(mockSystemStatus).mockResolvedValueOnce(loginStatus);
      mockRepository.update.mockResolvedValue(undefined);

      // when: setUserSessionActive(true)를 호출하면
      const result = await service.setUserSessionActive(true);

      // then: 세션 활성 상태가 true로 설정되고 로그인 이벤트가 기록되어야 한다
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, {
        isUserSessionActive: true,
        lastEvent: 'user-login',
      });
      expect(result.isUserSessionActive).toBe(true);
      expect(result.lastEvent).toBe('user-login');
    });

    test('세션 활성 상태를 false로 설정하면 로그아웃 상태로 설정해야 한다.', async () => {
      // given: SystemStatus가 초기화되어 있고, 로그아웃 후 상태가 있는 경우
      const logoutStatus: SystemStatus = {
        ...mockSystemStatus,
        isUserSessionActive: false,
        lastEvent: 'user-logout',
      };

      mockRepository.findOne.mockResolvedValueOnce(mockSystemStatus).mockResolvedValueOnce(logoutStatus);
      mockRepository.update.mockResolvedValue(undefined);

      // when: setUserSessionActive(false)를 호출하면
      const result = await service.setUserSessionActive(false);

      // then: 세션 활성 상태가 false로 설정되고 로그아웃 이벤트가 기록되어야 한다
      expect(mockRepository.update).toHaveBeenCalledWith(mockSystemStatus.id, {
        isUserSessionActive: false,
        lastEvent: 'user-logout',
      });
      expect(result.isUserSessionActive).toBe(false);
      expect(result.lastEvent).toBe('user-logout');
    });
  });
});

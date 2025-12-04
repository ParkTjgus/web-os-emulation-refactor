import { Test, TestingModule } from '@nestjs/testing';
import { SseService } from './sse.service';
import { Response } from 'express';

describe('SseService', () => {
  let service: SseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SseService],
    }).compile();

    service = module.get<SseService>(SseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addSubscriber', () => {
    it('구독자를 추가하고 SSE 헤더를 설정해야 함', () => {
      const setHeaderMock = jest.fn();
      const onMock = jest.fn();
      const mockRes = {
        setHeader: setHeaderMock,
        on: onMock,
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes);

      expect(setHeaderMock).toHaveBeenCalledWith('Content-Type', 'text/event-stream');
      expect(setHeaderMock).toHaveBeenCalledWith('Cache-Control', 'no-cache');
      expect(setHeaderMock).toHaveBeenCalledWith('Connection', 'keep-alive');
      expect(onMock).toHaveBeenCalledWith('close', expect.any(Function));
    });

    it('같은 채널에 여러 구독자를 추가할 수 있어야 함', () => {
      const mockRes1 = {
        setHeader: jest.fn(),
        on: jest.fn(),
      } as unknown as Response;

      const mockRes2 = {
        setHeader: jest.fn(),
        on: jest.fn(),
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes1);
      service.addSubscriber('testUser', mockRes2);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const subscribers = (service as any).subscribers.get('testUser') as Response[];
      expect(subscribers).toHaveLength(2);
    });
  });

  describe('removeSubscriber', () => {
    it('구독자를 제거해야 함', () => {
      const mockRes = {
        setHeader: jest.fn(),
        on: jest.fn(),
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes);
      service.removeSubscriber('testUser', mockRes);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const subscribers = (service as any).subscribers.get('testUser') as Response[] | undefined;
      expect(subscribers).toBeUndefined();
    });

    it('존재하지 않는 채널에서 제거해도 에러가 발생하지 않아야 함', () => {
      const mockRes = {
        setHeader: jest.fn(),
        on: jest.fn(),
      } as unknown as Response;

      expect(() => {
        service.removeSubscriber('user:nonexistent', mockRes);
      }).not.toThrow();
    });
  });

  describe('broadcast', () => {
    it('채널의 모든 구독자에게 메시지를 전송해야 함', async () => {
      const writeMock1 = jest.fn();
      const writeMock2 = jest.fn();
      const mockRes1 = {
        setHeader: jest.fn(),
        on: jest.fn(),
        write: writeMock1,
      } as unknown as Response;

      const mockRes2 = {
        setHeader: jest.fn(),
        on: jest.fn(),
        write: writeMock2,
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes1);
      service.addSubscriber('testUser', mockRes2);

      const testData = { type: 'window_update', data: { x: 100 } };
      await service.broadcast('testUser', testData);

      const expectedMessage = `data: ${JSON.stringify(testData)}\n\n`;
      expect(writeMock1).toHaveBeenCalledWith(expectedMessage);
      expect(writeMock2).toHaveBeenCalledWith(expectedMessage);
    });

    it('존재하지 않는 채널에 브로드캐스트해도 에러가 발생하지 않아야 함', () => {
      expect(async () => {
        await service.broadcast('nonexistentUserID', { test: 'data' });
      }).not.toThrow();
    });

    it('전송 실패 시 구독자를 제거해야 함', async () => {
      // console.error 모킹
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const mockRes = {
        setHeader: jest.fn(),
        on: jest.fn(),
        write: jest.fn().mockImplementation(() => {
          throw new Error('Write failed');
        }),
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes);

      await service.broadcast('testUser', { test: 'data' });

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const subscribers = (service as any).subscribers.get('testUser') as Response[] | undefined;
      expect(subscribers).toBeUndefined();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('연결 종료', () => {
    it('연결 종료 시 구독자가 자동으로 제거되어야 함', () => {
      let closeCallback: (() => void) | undefined;
      const mockRes = {
        setHeader: jest.fn(),
        on: jest.fn((event: string, callback: () => void) => {
          if (event === 'close') {
            closeCallback = callback;
          }
        }),
      } as unknown as Response;

      service.addSubscriber('testUser', mockRes);

      // close 이벤트 시뮬레이션
      if (closeCallback) {
        closeCallback();
      }

      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
      const subscribers = (service as any).subscribers.get('testUser') as Response[] | undefined;
      expect(subscribers).toBeUndefined();
    });
  });
});

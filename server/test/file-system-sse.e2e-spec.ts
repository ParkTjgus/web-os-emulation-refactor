import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '@/app.module';
import { SseService } from '@/modules/common/sse/sse.service';
import { FileLockService } from '@/modules/fileSystem/services/file-lock.service';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('FileSystem SSE (e2e)', () => {
  let app: INestApplication<App>;
  let sseService: SseService;
  let fileLockService: FileLockService;

  // 테스트용 경로
  const testDir = path.join(__dirname, '../user-homes/user1');
  const testFile = path.join(testDir, 'test-sse.txt');
  const testSubDir = path.join(testDir, 'test-sse-dir');

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    sseService = moduleFixture.get<SseService>(SseService);
    fileLockService = moduleFixture.get<FileLockService>(FileLockService);

    // 테스트 디렉토리 확인/생성
    try {
      await fs.access(testDir);
    } catch {
      await fs.mkdir(testDir, { recursive: true });
    }
  });

  afterAll(async () => {
    // 테스트 파일 정리
    try {
      await fs.unlink(testFile);
    } catch {
      // 파일이 없을 수 있음
    }

    try {
      await fs.rmdir(testSubDir);
    } catch {
      // 디렉토리가 없을 수 있음
    }

    await app.close();
  });

  beforeEach(async () => {
    // 현재 디렉토리를 /home/user1로 리셋 (cd 명령 실행)
    await request(app.getHttpServer()).post('/syscall').send({
      command: 'cd',
      data: '/home/user1',
      sessionId: 'reset-session',
    });

    // 각 테스트 전에 테스트 파일 정리
    try {
      await fs.unlink(testFile);
    } catch {
      // 파일이 없을 수 있음
    }

    try {
      await fs.rm(testSubDir, { recursive: true });
    } catch {
      // 디렉토리가 없을 수 있음
    }

    // 다른 테스트에서 생성한 파일들도 정리
    try {
      await fs.unlink(path.join(testDir, 'self-exclude.txt'));
    } catch {
      // 파일이 없을 수 있음
    }

    try {
      await fs.rm(path.join(testDir, 'test-cd-dir'), { recursive: true });
    } catch {
      // 디렉토리가 없을 수 있음
    }

    // 모든 파일 잠금 해제 (이전 테스트의 잠금 정리)
    const lockSessions = [
      'test-session-1',
      'test-session-2',
      'test-session-3',
      'test-session-4',
      'test-session-5',
      'test-session-6',
      'lock-session-1',
      'lock-session-2',
      'self-session-1',
      'reset-session',
    ];

    for (const sessionId of lockSessions) {
      fileLockService.releaseAllLocksForSession(sessionId);
    }
  });

  describe('파일 시스템 SSE 이벤트', () => {
    it('파일 생성 시 fs_file_created 이벤트 브로드캐스트', async () => {
      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'write',
          data: 'test-sse.txt Hello SSE!',
          sessionId: 'test-session-1',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_file_created',
        username: 'user1',
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      expect(lastCall[1].fileInfo).toMatchObject({
        name: 'test-sse.txt',
        type: 'file',
      });
      expect(lastCall[2]).toBe('test-session-1'); // excludeSessionId

      broadcastSpy.mockRestore();
    });

    it('파일 수정 시 fs_file_updated 이벤트 브로드캐스트', async () => {
      // 먼저 파일 생성
      await fs.writeFile(testFile, 'initial content', 'utf-8');

      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'write',
          data: 'test-sse.txt Updated content!',
          sessionId: 'test-session-2',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_file_updated',
        username: 'user1',
      });

      broadcastSpy.mockRestore();
    });

    it('파일 삭제 시 fs_file_deleted 이벤트 브로드캐스트', async () => {
      // 먼저 파일 생성
      await fs.writeFile(testFile, 'to be deleted', 'utf-8');

      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'rm',
          data: 'test-sse.txt',
          sessionId: 'test-session-3',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_file_deleted',
        username: 'user1',
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      expect(lastCall[1].path).toContain('test-sse.txt');

      broadcastSpy.mockRestore();
    });

    it('디렉토리 생성 시 fs_dir_created 이벤트 브로드캐스트', async () => {
      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'mkdir',
          data: 'test-sse-dir',
          sessionId: 'test-session-4',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_dir_created',
        username: 'user1',
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(lastCall[1].fileInfo?.path).toContain('test-sse-dir');

      broadcastSpy.mockRestore();
    });

    it('디렉토리 삭제 시 fs_dir_deleted 이벤트 브로드캐스트', async () => {
      // 먼저 디렉토리 생성
      await fs.mkdir(testSubDir);

      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'rm',
          data: 'test-sse-dir',
          sessionId: 'test-session-5',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_dir_deleted',
        username: 'user1',
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      expect(lastCall[1].path).toContain('test-sse-dir');

      broadcastSpy.mockRestore();
    });

    it('cd 명령 시 fs_dir_changed 이벤트 브로드캐스트', async () => {
      // syscall API로 디렉토리 생성
      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'mkdir',
          data: 'test-cd-dir',
          sessionId: 'test-session-6',
        })
        .expect(200);

      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      const response = await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'cd',
          data: 'test-cd-dir',
          sessionId: 'test-session-6',
        })
        .expect(200);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(response.body.output).toContain('변경되었습니다');
      expect(broadcastSpy).toHaveBeenCalled();

      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[1]).toMatchObject({
        type: 'fs_dir_changed',
        username: 'user1',
      });
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      expect(lastCall[1].currentDir).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-expect-error
      expect(lastCall[1].currentDir).toContain('test-cd-dir');

      broadcastSpy.mockRestore();
    });
  });

  describe('파일 잠금 기능', () => {
    it('파일 잠금 획득 성공', async () => {
      const filePath = '/home/user1/test-sse.txt';
      const result = await fileLockService.acquireLock(filePath, 'session-1', 'user1');

      expect(result).toBe(true);
      expect(fileLockService.getLockInfo(filePath)).toMatchObject({
        sessionId: 'session-1',
        username: 'user1',
      });

      // 정리
      await fileLockService.releaseLock(filePath, 'session-1');
    });

    it('동일 세션은 재진입 허용', async () => {
      const filePath = '/home/user1/test-sse.txt';

      // 첫 번째 잠금
      await fileLockService.acquireLock(filePath, 'session-1', 'user1');

      // 같은 세션이 다시 잠금 시도
      const result = await fileLockService.acquireLock(filePath, 'session-1', 'user1');

      expect(result).toBe(true);

      // 정리
      await fileLockService.releaseLock(filePath, 'session-1');
    });

    it('다른 세션은 잠금 획득 실패', async () => {
      const filePath = '/home/user1/test-sse.txt';

      // 세션1이 잠금 획득
      await fileLockService.acquireLock(filePath, 'session-1', 'user1');

      // 세션2가 잠금 시도
      const result = await fileLockService.acquireLock(filePath, 'session-2', 'user1');

      expect(result).toBe(false);

      // 정리
      await fileLockService.releaseLock(filePath, 'session-1');
    });

    it('잠금된 파일은 다른 세션에서 쓰기 실패', async () => {
      const filePath = '/home/user1/test-sse.txt';

      // 세션1이 파일을 미리 잠금 (FileLockService로 직접)
      await fileLockService.acquireLock(filePath, 'lock-session-1', 'user1');

      // 세션2가 같은 파일 쓰기 시도
      const response = await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'write',
          data: 'test-sse.txt Session 2 content',
          sessionId: 'lock-session-2',
        })
        .expect(200);

      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      expect(response.body.output).toContain('잠겨있습니다');

      // 정리
      await fileLockService.releaseLock(filePath, 'lock-session-1');
    });

    it('세션 종료 시 모든 잠금 해제', async () => {
      const filePath1 = '/home/user1/file1.txt';
      const filePath2 = '/home/user1/file2.txt';

      // 세션이 여러 파일 잠금
      await fileLockService.acquireLock(filePath1, 'session-multi', 'user1');
      await fileLockService.acquireLock(filePath2, 'session-multi', 'user1');

      expect(fileLockService.getLockInfo(filePath1)).toBeDefined();
      expect(fileLockService.getLockInfo(filePath2)).toBeDefined();

      // 세션 종료 시 모든 잠금 해제
      fileLockService.releaseAllLocksForSession('session-multi');

      expect(fileLockService.getLockInfo(filePath1)).toBeUndefined();
      expect(fileLockService.getLockInfo(filePath2)).toBeUndefined();
    });

    it('잠금 남은 시간 확인', async () => {
      const filePath = '/home/user1/test-sse.txt';

      await fileLockService.acquireLock(filePath, 'session-time', 'user1');

      const remainingTime = fileLockService.getRemainingTime(filePath);

      expect(remainingTime).toBeGreaterThan(0);
      expect(remainingTime).toBeLessThanOrEqual(30); // 30초 타임아웃

      // 정리
      await fileLockService.releaseLock(filePath, 'session-time');
    });
  });

  describe('Self-Exclusion', () => {
    it('본인 세션은 SSE 이벤트를 받지 않음', async () => {
      const broadcastSpy = jest.spyOn(sseService, 'broadcast');

      await request(app.getHttpServer())
        .post('/syscall')
        .send({
          command: 'write',
          data: 'self-exclude.txt Test',
          sessionId: 'self-session-1',
        })
        .expect(200);

      expect(broadcastSpy).toHaveBeenCalled();

      // broadcast 호출 시 excludeSessionId가 전달되었는지 확인
      const lastCall = broadcastSpy.mock.calls[broadcastSpy.mock.calls.length - 1];
      expect(lastCall[2]).toBe('self-session-1'); // excludeSessionId 확인

      broadcastSpy.mockRestore();

      // 정리
      try {
        await fs.unlink(path.join(testDir, 'self-exclude.txt'));
      } catch {
        // 파일이 없을 수 있음
      }
    });
  });
});

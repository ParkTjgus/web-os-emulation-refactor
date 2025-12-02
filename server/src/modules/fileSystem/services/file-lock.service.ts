import { Injectable, Logger } from '@nestjs/common';

export interface FileLockInfo {
  sessionId: string;
  username: string;
  lockedAt: Date;
  timeout: NodeJS.Timeout;
}

@Injectable()
export class FileLockService {
  private readonly logger = new Logger(FileLockService.name);
  private readonly locks = new Map<string, FileLockInfo>();
  private readonly LOCK_TIMEOUT_MS = 30000; // 30초

  /**
   * 파일 잠금 획득을 시도합니다.
   * @param filePath 가상 파일 경로 (예: /home/user1/test.txt)
   * @param sessionId SSE 세션 ID
   * @param username 사용자 이름
   * @returns 잠금 획득 성공 여부
   */
  acquireLock(filePath: string, sessionId: string, username: string): Promise<boolean> {
    const existingLock = this.locks.get(filePath);

    // 이미 잠겨있는 경우
    if (existingLock) {
      // 동일 세션이면 재진입 허용
      if (existingLock.sessionId === sessionId) {
        // 기존 타이머 클리어 후 새로 설정
        clearTimeout(existingLock.timeout);
        existingLock.timeout = this.scheduleAutoRelease(filePath);
        existingLock.lockedAt = new Date();

        return Promise.resolve(true);
      }

      // 다른 세션이 잠그고 있으면 실패
      return Promise.resolve(false);
    }

    // 잠금 획득
    const timeout = this.scheduleAutoRelease(filePath);
    this.locks.set(filePath, {
      sessionId,
      username,
      lockedAt: new Date(),
      timeout,
    });

    return Promise.resolve(true);
  }

  /**
   * 파일 잠금을 해제합니다.
   * @param filePath 가상 파일 경로
   * @param sessionId SSE 세션 ID
   */
  releaseLock(filePath: string, sessionId: string): Promise<void> {
    const lock = this.locks.get(filePath);

    if (!lock) {
      return Promise.resolve();
    }

    // 동일 세션만 해제 가능
    if (lock.sessionId === sessionId) {
      clearTimeout(lock.timeout);
      this.locks.delete(filePath);
    }

    return Promise.resolve();
  }

  /**
   * 파일 잠금 정보를 가져옵니다.
   * @param filePath 가상 파일 경로
   * @returns 잠금 정보 또는 undefined
   */
  getLockInfo(filePath: string): FileLockInfo | undefined {
    return this.locks.get(filePath);
  }

  /**
   * 세션의 모든 잠금을 해제합니다.
   * SSE 연결 종료 시 호출됩니다.
   * @param sessionId SSE 세션 ID
   */
  releaseAllLocksForSession(sessionId: string): void {
    for (const [filePath, lock] of this.locks.entries()) {
      if (lock.sessionId === sessionId) {
        clearTimeout(lock.timeout);
        this.locks.delete(filePath);
      }
    }
  }

  /**
   * 잠금 자동 해제 타이머를 설정합니다.
   * @param filePath 가상 파일 경로
   * @returns 타이머 ID
   */
  private scheduleAutoRelease(filePath: string): NodeJS.Timeout {
    return setTimeout(() => {
      const lock = this.locks.get(filePath);

      if (lock) {
        this.locks.delete(filePath);
        this.logger.log(`[FileLockService] 자동 해제: ${filePath} (세션: ${lock.sessionId})`);
      }
    }, this.LOCK_TIMEOUT_MS);
  }

  /**
   * 잠금 남은 시간을 초 단위로 반환합니다.
   * @param filePath 가상 파일 경로
   * @returns 남은 시간(초) 또는 null
   */
  getRemainingTime(filePath: string): number | null {
    const lock = this.locks.get(filePath);

    if (!lock) {
      return null;
    }

    const elapsed = Date.now() - lock.lockedAt.getTime();
    const remaining = Math.ceil((this.LOCK_TIMEOUT_MS - elapsed) / 1000);

    return Math.max(0, remaining);
  }
}

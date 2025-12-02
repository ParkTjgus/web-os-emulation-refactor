import { Injectable } from '@nestjs/common';
import { File } from '@entities/file.entity';
import { ConflictResolution, IConflictResolver } from '../interfaces/conflict-resolver.interface';
import { FileLockService } from '../services/file-lock.service';

/**
 * 파일 잠금 기반 충돌 해결 전략
 *
 * Phase 1-5에서 사용하는 기본 충돌 해결 방식입니다.
 * 파일이 잠겨있으면 변경을 거부하고, 잠겨있지 않으면 수락합니다.
 */
@Injectable()
export class LockBasedResolver implements IConflictResolver {
  constructor(private readonly fileLockService: FileLockService) {}

  resolve(currentVersion: File, incomingChange: Partial<File>, sessionId: string): Promise<ConflictResolution> {
    const filePath = this.getFilePath(currentVersion);
    const lockInfo = this.fileLockService.getLockInfo(filePath);

    // 잠겨있지 않으면 수락
    if (!lockInfo) {
      return Promise.resolve({
        strategy: 'accept',
        message: '변경사항 적용 완료',
      });
    }

    // 동일 세션이면 수락
    if (lockInfo.sessionId === sessionId) {
      return Promise.resolve({
        strategy: 'accept',
        message: '변경사항 적용 완료 (본인 잠금)',
      });
    }

    // 다른 세션이 잠그고 있으면 거부
    const remainingTime = this.fileLockService.getRemainingTime(filePath);

    return Promise.resolve({
      strategy: 'reject',
      message: `파일이 다른 세션에 의해 잠겨있습니다.${remainingTime ? ` (잠금 만료: ${remainingTime}초 후)` : ''}`,
    });
  }

  /**
   * 파일 엔티티로부터 가상 경로를 생성합니다.
   * @param file 파일 엔티티
   * @returns 가상 파일 경로
   */
  private getFilePath(file: File): string {
    // file.path가 '/'로 끝나지 않으면 추가
    const normalizedPath = file.path.endsWith('/') ? file.path : `${file.path}/`;

    return `${normalizedPath}${file.name}`;
  }
}

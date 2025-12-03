import { File } from '@entities/file.entity';

export interface ConflictResolution {
  strategy: 'accept' | 'reject' | 'merge';
  resolvedContent?: string;
  message: string;
}

export interface MergeMetadata {
  conflictingVersions: number;
  baseVersion?: File;
  timestamp: Date;
}

/**
 * 파일 충돌 해결 전략을 정의하는 인터페이스
 * Strategy Pattern을 사용하여 다양한 충돌 해결 전략을 구현할 수 있습니다.
 *
 * 구현체:
 * - LockBasedResolver: 파일 잠금 기반 충돌 방지
 * - CrdtResolver: CRDT 기반 병합
 */
export interface IConflictResolver {
  /**
   * 파일 충돌을 해결합니다.
   * @param currentVersion 현재 파일 버전
   * @param incomingChange 들어오는 변경사항
   * @param sessionId 요청한 세션 ID
   * @returns 충돌 해결 결과
   */
  resolve(currentVersion: File, incomingChange: Partial<File>, sessionId: string): Promise<ConflictResolution>;

  /**
   * 여러 버전을 병합합니다. (CRDT 방식 전용)
   * 선택적 메서드로, CRDT Resolver만 구현합니다.
   * @param versions 병합할 파일 버전들
   * @param metadata 병합 메타데이터
   * @returns 병합된 파일
   */
  merge?(versions: File[], metadata: MergeMetadata): Promise<File>;
}

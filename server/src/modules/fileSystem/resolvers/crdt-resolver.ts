import { Injectable, Logger } from '@nestjs/common';
import { File } from '@entities/file.entity';
import { ConflictResolution, IConflictResolver, MergeMetadata } from '../interfaces/conflict-resolver.interface';

/**
 * CRDT 기반 충돌 해결 전략 (Stub 구현)
 *
 * 실제 구현 시 Automerge 또는 Yjs 같은 CRDT 라이브러리 사용 예정
 *
 * 사용 예시:
 * - 실시간 협업 편집 (여러 사용자가 동시에 파일 수정)
 * - 오프라인 모드 지원 (나중에 자동 병합)
 * - Git merge 스타일의 자동 병합
 */
@Injectable()
export class CrdtResolver implements IConflictResolver {
  private readonly logger = new Logger(CrdtResolver.name);

  /**
   * CRDT 기반 충돌 해결
   *
   * @param currentVersion 현재 파일 상태
   * @param incomingChange 들어오는 변경사항
   * @param sessionId 변경 요청한 세션 ID
   * @returns 병합 결과
   */
  resolve(currentVersion: File, incomingChange: Partial<File>, sessionId: string): Promise<ConflictResolution> {
    // TODO: 실제 CRDT 라이브러리 사용하여 병합

    this.logger.warn(
      `[CrdtResolver] CRDT 병합이 아직 구현되지 않았습니다. ` + `파일: ${currentVersion.name}, 세션: ${sessionId}`,
    );

    // 임시: 단순히 들어오는 변경사항을 우선시
    return Promise.resolve({
      strategy: 'merge',
      resolvedContent: incomingChange.content || currentVersion.content,
      message: 'CRDT 병합 대기 중 (임시로 최신 변경사항 적용)',
    });
  }

  /**
   * 여러 버전의 파일을 CRDT 방식으로 병합
   *
   * @param _versions 병합할 파일 버전들
   * @param _metadata 병합 메타데이터 (타임스탬프, 벡터 클락 등)
   * @returns 병합된 파일
   */
  merge(_versions: File[], _metadata?: MergeMetadata): Promise<File> {
    // TODO: 실제 CRDT 병합 로직 구현
    //
    // CRDT 병합은 다음 정보를 활용:
    // - 벡터 클락 (Vector Clock): 인과관계 추적
    // - 논리적 타임스탬프 (Lamport Timestamp): 이벤트 순서
    // - Operation Transformation: 동시 수정 조정
    //
    // 병합 규칙:
    // 1. 인과관계가 없는 변경사항은 모두 적용
    // 2. 충돌하는 변경사항은 타임스탬프 또는 세션 ID로 우선순위 결정
    // 3. 텍스트 내용은 OT(Operational Transformation) 또는 CRDT 알고리즘 사용

    return Promise.reject(
      new Error(
        'CrdtResolver.merge()는 아직 구현되지 않았습니다. ' +
          'Automerge 또는 Yjs 라이브러리를 사용하여 구현 예정입니다.',
      ),
    );
  }
}

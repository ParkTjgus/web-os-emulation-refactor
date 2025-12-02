export type FileSystemEventType =
  | 'fs_file_created' // 파일 생성
  | 'fs_file_updated' // 파일 내용 수정
  | 'fs_file_deleted' // 파일 삭제
  | 'fs_dir_created' // 디렉토리 생성
  | 'fs_dir_deleted' // 디렉토리 삭제
  | 'fs_dir_changed' // 현재 디렉토리 이동 (cd)
  | 'fs_state'; // 전체 파일 시스템 상태 동기화

export interface FileInfo {
  name: string;
  path: string;
  type: 'file' | 'dir';
  content?: string;
  size?: number;
  modifiedAt?: Date;
}

/**
 * 파일 시스템 SSE 이벤트 DTO
 *
 * 클라이언트로 전송되는 파일 시스템 변경 이벤트를 정의합니다.
 */
export class FileSystemEventDto {
  type: FileSystemEventType;
  username: string;
  sessionId?: string;
  timestamp: Date;

  // 각 이벤트별 선택적 필드
  path?: string; // fs_file_deleted, fs_dir_deleted, fs_dir_changed
  fileInfo?: FileInfo; // fs_file_created, fs_file_updated, fs_dir_created
  currentDir?: string; // fs_dir_changed
  files?: FileInfo[]; // fs_state

  constructor(type: FileSystemEventType, username: string, sessionId?: string) {
    this.type = type;
    this.username = username;
    this.sessionId = sessionId;
    this.timestamp = new Date();
  }

  /**
   * 파일 생성 이벤트를 생성합니다.
   */
  static fileCreated(username: string, fileInfo: FileInfo, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_file_created', username, sessionId);
    event.fileInfo = fileInfo;

    return event;
  }

  /**
   * 파일 수정 이벤트를 생성합니다.
   */
  static fileUpdated(username: string, fileInfo: FileInfo, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_file_updated', username, sessionId);
    event.fileInfo = fileInfo;

    return event;
  }

  /**
   * 파일 삭제 이벤트를 생성합니다.
   */
  static fileDeleted(username: string, path: string, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_file_deleted', username, sessionId);
    event.path = path;

    return event;
  }

  /**
   * 디렉토리 생성 이벤트를 생성합니다.
   */
  static dirCreated(username: string, fileInfo: FileInfo, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_dir_created', username, sessionId);
    event.fileInfo = fileInfo;

    return event;
  }

  /**
   * 디렉토리 삭제 이벤트를 생성합니다.
   */
  static dirDeleted(username: string, path: string, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_dir_deleted', username, sessionId);
    event.path = path;

    return event;
  }

  /**
   * 디렉토리 변경 이벤트를 생성합니다.
   */
  static dirChanged(username: string, currentDir: string, sessionId?: string): FileSystemEventDto {
    const event = new FileSystemEventDto('fs_dir_changed', username, sessionId);
    event.currentDir = currentDir;
    event.path = currentDir;

    return event;
  }
}

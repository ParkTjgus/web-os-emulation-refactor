import { useFileSystemStore } from '@/store/fileSystemStore';
import { FileInfo, FileSystemEvent } from '@/types/gui-event';

/**
 * 파일 시스템 SSE 이벤트를 처리합니다.
 * @param event 파일 시스템 이벤트
 */
export async function handleFileSystemEvent(event: FileSystemEvent): Promise<void> {
  const store = useFileSystemStore.getState();

  switch (event.type) {
    case 'fs_file_created':
    case 'fs_file_updated':
      if (event.fileInfo) {
        // 파일 정보 업데이트
        store.upsertFile(event.fileInfo);

        // 파일 내용이 있으면 캐시에 저장
        if (event.fileInfo.content) {
          store.updateFileContent(event.fileInfo.path, event.fileInfo.content);
        }

        // 상위 디렉토리 캐시 무효화 (ls 명령어가 다시 조회하도록)
        const dirPath = event.fileInfo.path.substring(0, event.fileInfo.path.lastIndexOf('/')) || '/home/user1';
        store.invalidateCache(dirPath);

        console.log(`[FileSystem] 파일 ${event.type === 'fs_file_created' ? '생성' : '수정'}: ${event.fileInfo.path}`);
      }

      break;

    case 'fs_file_deleted':
      if (event.path) {
        // 파일 삭제
        store.deleteFile(event.path);

        // 상위 디렉토리 캐시 무효화
        const dirPath = event.path.substring(0, event.path.lastIndexOf('/')) || '/home/user1';
        store.invalidateCache(dirPath);

        console.log(`[FileSystem] 파일 삭제: ${event.path}`);
      }

      break;

    case 'fs_dir_created':
      if (event.fileInfo) {
        // 디렉토리 정보 업데이트
        store.upsertFile(event.fileInfo);

        // 상위 디렉토리 캐시 무효화
        const dirPath = event.fileInfo.path.substring(0, event.fileInfo.path.lastIndexOf('/')) || '/home/user1';
        store.invalidateCache(dirPath);

        console.log(`[FileSystem] 디렉토리 생성: ${event.fileInfo.path}`);
      }

      break;

    case 'fs_dir_deleted':
      if (event.path) {
        // 디렉토리 및 하위 디렉토리 삭제
        store.deleteDirectory(event.path);

        console.log(`[FileSystem] 디렉토리 삭제: ${event.path}`);
      }

      break;

    case 'fs_dir_changed':
      // cd 명령어 - 터미널마다 독립적이므로 특별한 처리 없음
      // 각 터미널은 자신의 currentDirectory를 관리
      if (event.currentDir) {
        console.log(`[FileSystem] 디렉토리 변경 알림: ${event.currentDir}`);
      }

      break;

    case 'fs_state':
      // 전체 동기화 - 필요 시 구현
      if (event.files && event.files.length > 0) {
        console.log(`[FileSystem] 전체 상태 동기화: ${event.files.length}개 파일`);
        store.clearAllCache();

        // 각 파일을 적절한 디렉토리 캐시에 추가
        const filesByDir = new Map<string, FileInfo[]>();

        for (const file of event.files) {
          const dirPath = file.path.substring(0, file.path.lastIndexOf('/')) || '/home/user1';

          if (!filesByDir.has(dirPath)) {
            filesByDir.set(dirPath, []);
          }

          const dirFiles = filesByDir.get(dirPath);

          if (dirFiles) {
            dirFiles.push(file);
          }
        }

        // 디렉토리별로 캐시 업데이트
        for (const [dirPath, files] of filesByDir.entries()) {
          store.updateFileList(dirPath, files);
        }
      }

      break;

    default:
      console.warn('[FileSystem] 알 수 없는 이벤트 타입:', event.type);
  }
}

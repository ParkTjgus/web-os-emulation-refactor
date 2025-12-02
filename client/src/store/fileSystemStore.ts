import { create } from 'zustand';

// eslint-disable-next-line import/exports-last
export interface FileInfo {
  name: string;
  path: string;
  type: 'file' | 'dir';
  content?: string;
  size?: number;
  modifiedAt?: Date;
}

interface CacheEntry {
  data: FileInfo[];
  timestamp: number;
}

interface FileSystemStore {
  // 상태
  currentDirectories: Map<string, string>; // terminalId -> currentDir
  fileCache: Map<string, CacheEntry>; // path -> { files, timestamp }
  contentCache: Map<string, string>; // filePath -> content

  // 디렉토리 관리
  setCurrentDirectory: (terminalId: string, path: string) => void;
  getCurrentDirectory: (terminalId: string) => string;

  // 파일 목록 캐시
  updateFileList: (path: string, files: FileInfo[]) => void;
  getFileList: (path: string, maxAge?: number) => FileInfo[] | null;

  // 파일 CRUD
  upsertFile: (fileInfo: FileInfo) => void;
  deleteFile: (path: string) => void;
  deleteDirectory: (path: string) => void;

  // 파일 내용 캐시
  updateFileContent: (path: string, content: string) => void;
  getFileContent: (path: string) => string | null;

  // 캐시 관리
  invalidateCache: (path: string) => void;
  clearAllCache: () => void;
}

export const useFileSystemStore = create<FileSystemStore>((set, get) => ({
  currentDirectories: new Map(),
  fileCache: new Map(),
  contentCache: new Map(),

  setCurrentDirectory: (terminalId, path) =>
    set((state) => {
      const newDirs = new Map(state.currentDirectories);
      newDirs.set(terminalId, path);

      return { currentDirectories: newDirs };
    }),

  getCurrentDirectory: (terminalId) => get().currentDirectories.get(terminalId) || '/home/user1',

  updateFileList: (path, files) =>
    set((state) => {
      const newCache = new Map(state.fileCache);
      newCache.set(path, { data: files, timestamp: Date.now() });

      return { fileCache: newCache };
    }),

  getFileList: (path, maxAge = 5000) => {
    const entry = get().fileCache.get(path);

    if (!entry) {
      return null;
    }

    if (Date.now() - entry.timestamp > maxAge) {
      return null;
    }

    return entry.data;
  },

  upsertFile: (fileInfo) =>
    set((state) => {
      // 파일이 속한 디렉토리 경로 추출
      const dirPath = fileInfo.path.substring(0, fileInfo.path.lastIndexOf('/')) || '/home/user1';
      const entry = state.fileCache.get(dirPath);

      if (!entry) {
        // 캐시에 디렉토리가 없으면 새로 생성
        const newCache = new Map(state.fileCache);
        newCache.set(dirPath, { data: [fileInfo], timestamp: Date.now() });

        return { fileCache: newCache };
      }

      // 기존 파일 제거 후 새 파일 추가
      const updatedFiles = entry.data.filter((f) => f.path !== fileInfo.path);
      updatedFiles.push(fileInfo);

      const newCache = new Map(state.fileCache);
      newCache.set(dirPath, { data: updatedFiles, timestamp: Date.now() });

      return { fileCache: newCache };
    }),

  deleteFile: (path) =>
    set((state) => {
      const dirPath = path.substring(0, path.lastIndexOf('/')) || '/home/user1';
      const entry = state.fileCache.get(dirPath);

      if (!entry) {
        return state;
      }

      const updatedFiles = entry.data.filter((f) => f.path !== path);
      const newCache = new Map(state.fileCache);
      newCache.set(dirPath, { data: updatedFiles, timestamp: Date.now() });

      // 파일 내용 캐시도 삭제
      const newContentCache = new Map(state.contentCache);
      newContentCache.delete(path);

      return { fileCache: newCache, contentCache: newContentCache };
    }),

  deleteDirectory: (path) =>
    set((state) => {
      const newCache = new Map(state.fileCache);
      const newContentCache = new Map(state.contentCache);

      // 해당 디렉토리 및 하위 디렉토리 캐시 삭제
      for (const [cachedPath] of state.fileCache) {
        if (cachedPath === path || cachedPath.startsWith(`${path}/`)) {
          newCache.delete(cachedPath);
        }
      }

      // 해당 디렉토리 내 파일 내용 캐시 삭제
      for (const [filePath] of state.contentCache) {
        if (filePath.startsWith(`${path}/`)) {
          newContentCache.delete(filePath);
        }
      }

      return { fileCache: newCache, contentCache: newContentCache };
    }),

  updateFileContent: (path, content) =>
    set((state) => {
      const newContentCache = new Map(state.contentCache);
      newContentCache.set(path, content);

      return { contentCache: newContentCache };
    }),

  getFileContent: (path) => get().contentCache.get(path) || null,

  invalidateCache: (path) =>
    set((state) => {
      const newCache = new Map(state.fileCache);
      newCache.delete(path);

      return { fileCache: newCache };
    }),

  clearAllCache: () => set({ fileCache: new Map(), contentCache: new Map() }),
}));

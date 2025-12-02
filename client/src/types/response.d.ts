export interface SystemCommandResponse {
  status: number;
  message: string;
  timestamp: Date;
}

export interface SystemStatusResponse {
  isBooted: boolean;
  isFileSystemMounted: boolean;
  isNetworkOnline: boolean;
  isUserSessionActive: boolean;
  activeProcesses: number;
  activeWindows: number;
  lastEvent: string;
  version: string;
}

export interface SyscallResponse {
  output: string;
}

// TODO: 윈도우 api 명세, 백엔드 변화에 유동적으로 맞추기
export interface WindowOpenResponse {
  status: string;
  message: string;
  savedAt: Date;
  userId: string; // uuid
  username: string;
  openedWindowId: string;
}

export interface windowDto {
  id: string;
  type: 'terminal' | 'notepad' | 'settings';
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex?: number /* 서버에서 할당할 수 있으므로 optional */;
  isMinimized: boolean;
  isMaximized: boolean;
  isFocused: boolean;
  content?: unknown;
}

export interface WindowListResponse {
  status: number;
  message: string;
  timestamp: string;
  data: { windows: windowDto[]; status?; type?; username: string };
}

export interface WindowUpdateData {
  windowId: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  zIndex?: number;
  isMinimized?: boolean;
  isMaximized?: boolean;
}

export interface WindowCreateData {
  windowId: string;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

export interface WindowCloseResponse {
  status: string;
  message: string;
  userId: string;
  username: string;
  deletedWindowId: string;
}

export interface WindowUpdateResponse {
  status: number;
  message: string;
  timestamp: string;
}

export interface WindowUpdateResponse {
  status: number;
  message: string;
  timestamp: string;
}

export interface WindowOpenResponseData {
  status: number | string;
  openedWindowId?: string;
  message?: string;
}

export type WindowOpenApiResponse = { data: WindowOpenResponseData } | WindowOpenResponseData;

export interface WindowCreateResponse {
  id: string;
  type: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex?: number;
  isMinimized?: boolean;
  isMaximized?: boolean;
  isFocused?: boolean;
  content?: string;
}

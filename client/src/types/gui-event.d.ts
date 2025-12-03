interface GuiEventBase {
  type: string;
  message?: string;
  timeStamp?: string;
  username?: string;
}

interface ConnectedEvent extends GuiEventBase {
  type: 'connected';
  sessionId: string;
}

interface WindowCreatedEvent extends GuiEventBase {
  type: 'window_created';
  userId: string;
  openedWindowId: string;
  window?: WindowState[];
}

interface WindowUpdatedEvent extends GuiEventBase {
  type: 'window_updated';
  updatedWindowId: string;
  window: {
    id: string;
    type: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    zIndex: number;
    isMinimized: boolean;
    isMaximized: boolean;
    isFocused: boolean;
    title?: string;
  };
}

interface WindowDeletedEvent extends GuiEventBase {
  type: 'window_deleted';
  deletedWindowId: string;
}

interface WindowState {
  id: string;
  type: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  isMinimized: boolean;
  isMaximized: boolean;
  isFocused: boolean;
  title?: string;
}

interface WindowStateEvent extends GuiEventBase {
  type: 'window_state';
  status?: number;
  windows: WindowState[];
}

interface LegacyEventData {
  windowId?: string;
  title?: string;
  appName?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  zIndex?: number;
  username?: string;
  timestamp?: number;
}

interface LegacyEvent extends GuiEventBase {
  type: 'legacy';
  data?: LegacyEventData;
}

interface FileInfo {
  name: string;
  path: string;
  type: 'file' | 'dir';
  content?: string;
  size?: number;
  modifiedAt?: Date;
}

interface FileSystemEvent extends GuiEventBase {
  type:
    | 'fs_file_created'
    | 'fs_file_updated'
    | 'fs_file_deleted'
    | 'fs_dir_created'
    | 'fs_dir_deleted'
    | 'fs_dir_changed'
    | 'fs_state';
  fileInfo?: FileInfo;
  path?: string;
  currentDir?: string;
  files?: FileInfo[];
}

type GuiEvent =
  | ConnectedEvent
  | WindowCreatedEvent
  | WindowUpdatedEvent
  | WindowDeletedEvent
  | WindowStateEvent
  | LegacyEvent
  | FileSystemEvent;

type GuiEventWithWindow = Extract<GuiEvent, { window: unknown }>;
type GuiEventWindowPayload = GuiEventWithWindow['window'];

export type { GuiEvent, GuiEventWindowPayload, FileSystemEvent, FileInfo };

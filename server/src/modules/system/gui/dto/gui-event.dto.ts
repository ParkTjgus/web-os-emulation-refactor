import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// 이벤트 타입별 데이터 인터페이스
export interface MouseEventData {
  x: number;
  y: number;
  button?: number; // 0: left, 1: middle, 2: right
}

export interface DragEventData {
  x: number;
  y: number;
  deltaX: number;
  deltaY: number;
}

export interface KeyEventData {
  key: string;
}

// Union Type
export type GuiEventData = MouseEventData | DragEventData | KeyEventData;

export class GuiEventDto {
  @ApiProperty({ example: 'root', description: '사용자 이름' })
  @IsString()
  userName: string;

  @ApiProperty({
    example: 'session-abc123',
    description: '클라이언트 세션 ID (SSE 연결 시 받은 ID)',
    required: false,
  })
  @IsString()
  @IsOptional()
  sessionId?: string;

  @ApiProperty({
    example: 'MOUSE_DOWN',
    enum: ['MOUSE_DOWN', 'MOUSE_UP', 'MOUSE_MOVE', 'DRAG_START', 'DRAG', 'DRAG_END', 'KEY_DOWN', 'KEY_UP'],
    description: '이벤트 타입',
  })
  @IsEnum(['MOUSE_DOWN', 'MOUSE_UP', 'MOUSE_MOVE', 'DRAG_START', 'DRAG', 'DRAG_END', 'KEY_DOWN', 'KEY_UP'])
  eventType: string;

  @ApiProperty({ example: 'win-123', description: '윈도우 ID', required: false })
  @IsString()
  @IsOptional()
  windowId?: string;

  @ApiProperty({
    example: { x: 100, y: 200, button: 0 },
    description: '이벤트 데이터',
    required: false,
  })
  @IsObject()
  @IsOptional()
  data?: GuiEventData;
}

// 타입 가드 함수들
export function isMouseEventData(eventType: string, data: GuiEventData): data is MouseEventData {
  return ['MOUSE_DOWN', 'MOUSE_UP', 'MOUSE_MOVE'].includes(eventType);
}

export function isDragEventData(eventType: string, data: GuiEventData): data is DragEventData {
  return ['DRAG_START', 'DRAG', 'DRAG_END'].includes(eventType);
}

export function isKeyEventData(eventType: string, data: GuiEventData): data is KeyEventData {
  return ['KEY_DOWN', 'KEY_UP'].includes(eventType);
}

import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';

export class GuiEventDto {
	@IsString()
	userName: string;

	@IsEnum(['mouseDown', 'mouseUp', 'mouseMove', 'click', 'dragStart', 'drag', 'dragEnd', 'keyDown', 'keyUp'])
	eventType: string;

	@IsString()
	@IsOptional()
	windowId?: string;

	@IsObject()
	@IsOptional()
	data?: GuiEventData;
}

// 이벤트 데이터 타입
export interface GuiEventData {
	// 마우스 이벤트
	x?: number;
	y?: number;
	button?: number; // 0: left, 1: middle, 2: right

	// 드래그 이벤트
	deltaX?: number;
	deltaY?: number;

	// 키보드 이벤트
	key?: string;

	// 기타
	[key: string]: unknown;
}

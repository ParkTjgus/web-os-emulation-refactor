import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GuiEventDto {
	@ApiProperty({ example: 'root', description: '사용자 이름' })
	@IsString()
	userName: string;

	@ApiProperty({
		example: 'mouseDown',
		enum: ['mouseDown', 'mouseUp', 'mouseMove', 'click', 'dragStart', 'drag', 'dragEnd', 'keyDown', 'keyUp'],
		description: '이벤트 타입',
	})
	@IsEnum(['mouseDown', 'mouseUp', 'mouseMove', 'click', 'dragStart', 'drag', 'dragEnd', 'keyDown', 'keyUp'])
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

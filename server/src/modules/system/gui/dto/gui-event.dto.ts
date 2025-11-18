import { IsString, IsEnum, IsOptional, IsObject } from 'class-validator';

export class GuiEventDto {
	@IsString()
	userName: string;

	@IsEnum([
		'mouseDown',
		'mouseMove',
		'mouseUp',
		'click',
		'drag',
		'window_update',
		'window_create',
		'window_close',
		'window_focus',
	])
	eventType: string;

	@IsString()
	@IsOptional()
	windowId?: string;

	@IsObject()
	@IsOptional()
	data?: Record<string, unknown>;
}

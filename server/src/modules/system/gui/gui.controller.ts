import { Controller, Post, Get, Body, Query, Res } from '@nestjs/common';
import { GuiService } from './gui.service';
import { GuiEventDto } from './dto/gui-event.dto';
import { GuiResponseDto } from './dto/guit-response.dto';
import type { Response } from 'express';
import { SseService } from '@/modules/common/sse/sse.service';
import { timeStamp } from 'console';

@Controller('system/gui')
export class GuiController {
	constructor(
		private readonly guiService: GuiService,
		private readonly sseService: SseService,
	) {}

	/**
	 * SSE 스트림 연결
	 * GET /system/gui/stream?userName=rootId
	 * 나중에 sse-controller로 옮길 수도 있음!!!!!!!!!!!!!!!!!!!!!!!!!!!!
	 */
	@Get('stream')
	handleStream(@Query('userName') userName: string, @Res() res: Response): void {
		this.sseService.addSubscriber(userName, res);
	}

	/**
	 * GUI 이벤트 처리
	 * POST /system/gui/event
	 */
	@Post('event')
	async handleGuiEvent(@Body() dto: GuiEventDto): Promise<GuiResponseDto> {
		const result = await this.guiService.handleGuiEvent(dto);

		// 성공(2xx)일 때만 브로드캐스트
		if (result.status >= 200 && result.status < 300) {
			this.sseService.broadcast(dto.userName, {
				status: result.status,
				type: dto.eventType,
				data: result.data,
			});
		}

		return {
			status: result.status,
			message: result.message,
			timestamp: result.timestamp,
		};
	}

	/**
	 * 이벤트 로그 조회
	 * GET /system/gui/logs?userName=rootId&eventType=window_update&limit=100
	 */
	@Get('logs')
	async getEventLogs(
		@Query('userName') userName: string,
		@Query('eventType') eventType?: string,
		@Query('limit') limit: number = 100,
	): Promise<Record<string, unknown>> {
		return await this.guiService.getEventLogs(userName, eventType, limit);
	}
}

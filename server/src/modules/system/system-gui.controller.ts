import { Controller, Post, Get, Body, Query, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiQuery } from '@nestjs/swagger'; // 스웨거 추가
import { SseConnectedDto } from './gui/dto/gui-apiProperty.dto';
import { SystemGuiService } from './gui/system-gui.service';
import { GuiEventDto } from './gui/dto/gui-event.dto';
import { GuiResponseDto } from './gui/dto/gui-response.dto';
import type { Response } from 'express';
import { SseService } from '@/modules/common/sse/sse.service';

@ApiTags('system/gui')
@Controller('system/gui')
export class SystemGuiController {
	constructor(
		private readonly guiService: SystemGuiService,
		private readonly sseService: SseService,
	) {}

	/**
	 * SSE 스트림 연결
	 * GET /system/gui/stream?userName=rootId
	 * 나중에 sse-controller로 옮길 수도 있음!!!!!!!!!!!!!!!!!!!!!!!!!!!!
	 */
	@Get('stream')
	@ApiOperation({
		summary: 'SSE 스트림 연결',
		description: '실시간 이벤트 브로드캐스트를 수신하기 위한 SSE 연결',
	})
	@ApiQuery({ name: 'userName', required: true, example: 'root' })
	@ApiResponse({
		status: 200,
		description: 'SSE 연결 성공',
		type: SseConnectedDto,
	})
	handleStream(@Query('userName') userName: string, @Res() res: Response): void {
		this.sseService.addSubscriber(userName, res);
	}

	/**
	 * GUI 이벤트 처리
	 * POST /system/gui/event
	 */
	@Post('event')
	@ApiOperation({
		summary: 'GUI 이벤트 전송',
		description: '마우스, 키보드 등 GUI 이벤트를 서버로 전송하고 모든 구독자에게 브로드캐스트',
	})
	@ApiBody({ type: GuiEventDto })
	@ApiResponse({ status: 200, description: '이벤트 처리 성공', type: GuiResponseDto })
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
	@ApiOperation({
		summary: '이벤트 로그 조회',
		description: '저장된 GUI 이벤트 로그 조회 (TODO: 로깅 테이블 구현 필요)',
	})
	@ApiQuery({ name: 'userName', required: true, example: 'rootId' })
	@ApiQuery({ name: 'eventType', required: false, example: 'mouseDown' })
	@ApiQuery({ name: 'limit', required: false, example: 100 })
	@ApiResponse({ status: 200, description: '로그 조회 성공' })
	async getEventLogs(
		@Query('userName') userName: string,
		@Query('eventType') eventType?: string,
		@Query('limit') limit: number = 100,
	): Promise<Record<string, unknown>> {
		return await this.guiService.getEventLogs(userName, eventType, limit);
	}
}

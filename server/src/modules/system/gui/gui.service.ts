import { Injectable } from '@nestjs/common';
import { GuiEventDto } from './dto/gui-event.dto';
import { GuiResponseDto } from './dto/guit-response.dto';

@Injectable()
export class GuiService {
	/**
	 * GUI 이벤트 처리 (이벤트 수집만)
	 */
	handleGuiEvent(dto: GuiEventDto): GuiResponseDto {
		const { eventType, windowId, data } = dto;

		// 이벤트 데이터 가공
		const eventData = {
			eventType,
			windowId,
			...data,
			timestamp: Date.now(),
		};

		return {
			status: 200,
			message: 'success',
			timestamp: Date.now(),
			data: eventData,
		};
	}

	/**
	 * 이벤트 로그 조회 (TODO: 로깅 테이블 구현 후) -> 이거는 시스템 로그 구현할지 이벤트 로그 구현할지 얘기가 필요
	 */
	getEventLogs(_userName: string, _eventType?: string, _limit: number = 100): Record<string, unknown> {
		return {
			status: 'success',
			logs: [],
			total: 0,
		};
	}
}

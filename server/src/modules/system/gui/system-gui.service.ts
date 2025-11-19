import { Injectable } from '@nestjs/common';
import { GuiEventDto, isMouseEventData, isDragEventData, isKeyEventData } from './dto/gui-event.dto';
import { GuiResponseDto } from './dto/gui-response.dto';

@Injectable()
export class SystemGuiService {
	/**
	 * GUI 이벤트 처리 (이벤트 수집만)
	 */
	async handleGuiEvent(dto: GuiEventDto): Promise<GuiResponseDto> {
		const { eventType, windowId, data } = dto;

		// 타입 가드 타입 체크만 하고 딱히 막지는 않음..
		if (data) {
			if (isMouseEventData(eventType, data)) {
				// data.x, data.y, data.button 사용 가능
				console.log(`Mouse: x=${data.x}, y=${data.y}, button=${data.button}`);
			} else if (isDragEventData(eventType, data)) {
				// data.deltaX, data.deltaY 사용 가능
				console.log(`Drag: deltaX=${data.deltaX}, deltaY=${data.deltaY}`);
			} else if (isKeyEventData(eventType, data)) {
				// data.key 사용 가능
				console.log(`Key: ${data.key}`);
			}
		}

		// 이벤트 데이터 가공
		const eventData = {
			eventType,
			windowId,
			...data,
			timestamp: new Date().toISOString(),
		};

		return {
			status: 200,
			message: 'success',
			timestamp: new Date().toISOString(),
			data: eventData,
		};
	}

	/**
	 * 이벤트 로그 조회 (TODO: 로깅 테이블 구현 후) -> 이거는 시스템 로그 구현할지 이벤트 로그 구현할지 얘기가 필요
	 */
	async getEventLogs(_userName: string, _eventType?: string, _limit: number = 100): Promise<Record<string, unknown>> {
		return {
			status: 'success',
			logs: [],
			total: 0,
		};
	}
}

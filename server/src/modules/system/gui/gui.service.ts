/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Response } from 'express';
import { SseService } from '@/modules/common/sse/sse.service';
import { Window } from '@entities/window.entity';
import { User } from '@entities/user.entity';
import { GuiEventDto } from './dto/gui-event.dto';
import { GuiResponseDto } from './dto/guit-response.dto';

@Injectable()
export class GuiService {
	constructor(
		private readonly sseService: SseService,
		@InjectRepository(Window)
		private readonly windowRepository: Repository<Window>,
		@InjectRepository(User)
		private readonly userRepository: Repository<User>,
	) {}

	/**
	 * SSE 구독자 추가
	 */
	addSseSubscriber(userName: string, res: Response): void {
		this.sseService.addSubscriber(userName, res);
	}

	/**
	 * GUI 이벤트 처리 (eventType별 분기)
	 */
	async handleGuiEvent(dto: GuiEventDto): Promise<GuiResponseDto> {
		const { userName, eventType, windowId, data } = dto;

		// userName으로 userId 조회
		const user = await this.userRepository.findOne({ where: { username: userName } });
		if (!user) {
			return {
				status: 404,
				message: 'User not found',
				timestamp: Date.now(),
			};
		}

		let result: any;

		switch (eventType) {
			case 'window_create':
				result = await this.createWindow(user.id, data);
				break;
			case 'window_update':
				result = await this.updateWindow(windowId!, data);
				break;
			case 'window_close':
				result = await this.closeWindow(windowId!);
				break;
			case 'window_focus':
				result = await this.focusWindow(windowId!);
				break;
			default:
				// mouseDown, mouseMove 등 기타 이벤트는 로깅만
				result = { eventType, data };
		}

		return {
			status: 200,
			message: 'success',
			timestamp: Date.now(),
			data: result,
		};
	}

	/**
	 * 윈도우 생성
	 */
	private async createWindow(userId: string, data: any): Promise<any> {
		// TODO: Application 조회 및 Window 생성 로직
		return { windowId: 'temp-id', ...data };
	}

	/**
	 * 윈도우 업데이트
	 */
	private async updateWindow(windowId: string, data: any): Promise<any> {
		// TODO: Window 업데이트 로직
		return { windowId, ...data };
	}

	/**
	 * 윈도우 닫기
	 */
	private async closeWindow(windowId: string): Promise<any> {
		// TODO: Window 삭제 로직
		return { windowId };
	}

	/**
	 * 윈도우 포커스
	 */
	private async focusWindow(windowId: string): Promise<any> {
		// TODO: Window zIndex 업데이트 로직
		return { windowId };
	}

	/**
	 * 이벤트 로그 조회
	 */
	async getEventLogs(userName: string, eventType?: string, limit: number = 100): Promise<any> {
		// TODO: 로그 테이블 조회 로직 (작업 대기)
		return {
			status: 'success',
			logs: [],
			total: 0,
		};
	}
}

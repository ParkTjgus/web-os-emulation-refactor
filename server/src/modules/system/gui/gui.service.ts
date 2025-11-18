/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Window } from '@entities/window.entity';
import { User } from '@entities/user.entity';
import { Application } from '@entities/application.entity';
import { GuiEventDto } from './dto/gui-event.dto';
import { GuiResponseDto } from './dto/guit-response.dto';

@Injectable()
export class GuiService {
	constructor(
		@InjectRepository(Window)
		private readonly windowRepository: Repository<Window>,

		@InjectRepository(User)
		private readonly userRepository: Repository<User>,

		@InjectRepository(Application)
		private readonly applicationRepository: Repository<Application>,
	) {}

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

		let result: Record<string, unknown>;
		const isDataEmpty = {
			status: 400,
			message: 'data is required for window_create event',
			timestamp: Date.now(),
		};

		switch (eventType) {
			case 'window_create':
				if (!data) return isDataEmpty;

				result = await this.createWindow(user.id, data);
				break;
			case 'window_update':
				if (!data) return isDataEmpty;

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

	// 일단은 async없이 구현

	/**
	 * 윈도우 생성
	 */
	private async createWindow(userId: string, data: Record<string, unknown>): Promise<Record<string, unknown>> {
		const { title, x, y, width, height, zIndex, appName } = data as {
			title: string;
			x: number;
			y: number;
			width: number;
			height: number;
			zIndex: number;
			appName?: string;
		};

		// Application 조회 (없으면 기본 앱 사용)
		let application: Application | null = null;
		if (appName) {
			application = await this.applicationRepository.findOne({ where: { name: appName } });
		}

		const window = this.windowRepository.create({
			owner: { id: userId } as User,
			application: application || undefined,
			title: title || 'Untitled',
			geometry: { x, y, width, height },
			isFocused: true,
			zIndex: zIndex || 1,
		});

		const saved = await this.windowRepository.save(window);

		return {
			windowId: saved.id,
			title: saved.title,
			x: saved.geometry.x,
			y: saved.geometry.y,
			width: saved.geometry.width,
			height: saved.geometry.height,
			zIndex: saved.zIndex,
		};
	}

	/**
	 * 윈도우 업데이트
	 */
	private async updateWindow(windowId: string, data: any): Promise<Record<string, unknown>> {
		// TODO: Window 업데이트 로직
		return { windowId, ...data };
	}

	/**
	 * 윈도우 닫기
	 */
	private async closeWindow(windowId: string): Promise<Record<string, unknown>> {
		// TODO: Window 삭제 로직
		return { windowId };
	}

	/**
	 * 윈도우 포커스
	 */
	private async focusWindow(windowId: string): Promise<Record<string, unknown>> {
		// TODO: Window zIndex 업데이트 로직
		return { windowId };
	}

	/**
	 * 이벤트 로그 조회
	 */
	async getEventLogs(userName: string, eventType?: string, limit: number = 100): Promise<Record<string, unknown>> {
		// TODO: 로그 테이블 조회 로직 (작업 대기)
		return {
			status: 'success',
			logs: [],
			total: 0,
		};
	}
}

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
import { Process } from '@entities/process.entity';

@Injectable()
export class GuiService {
	constructor(
		@InjectRepository(Window)
		private readonly windowRepository: Repository<Window>,

		@InjectRepository(User)
		private readonly userRepository: Repository<User>,

		@InjectRepository(Application)
		private readonly applicationRepository: Repository<Application>,

		@InjectRepository(Process)
		private readonly processRepository: Repository<Process>,
	) {}

	/**
	 * 에러 응답 생성 헬퍼
	 */
	private createErrorResponse(status: number, message: string): GuiResponseDto {
		return {
			status,
			message,
			timestamp: Date.now(),
		};
	}

	/**
	 * 성공 응답 생성 헬퍼
	 */
	private createSuccessResponse(data: Record<string, unknown>): GuiResponseDto {
		return {
			status: 200,
			message: 'success',
			timestamp: Date.now(),
			data,
		};
	}

	/**
	 * GUI 이벤트 처리 (eventType별 분기)
	 */
	async handleGuiEvent(dto: GuiEventDto): Promise<GuiResponseDto> {
		const { userName, eventType, data } = dto;

		// userName으로 userId 조회
		const user = await this.userRepository.findOne({ where: { username: userName } });
		if (!user) return this.createErrorResponse(404, 'User를 찾을 수 없습니다.');

		try {
			let result: Record<string, unknown>;

			switch (eventType) {
				case 'window_create':
					if (!data) {
						return this.createErrorResponse(400, 'window_create event에는 data가 필수입니다.');
					}
					await this.createProcess(user.id, data);
					result = await this.createWindow(user.id, data);
					break;
				case 'window_update':
					if (!data || !data.windowId) {
						return this.createErrorResponse(400, 'window_update event에는 data및 windowId가 필수입니다.');
					}
					result = await this.updateWindow(data.windowId as string, data);
					break;
				case 'window_close':
					if (!data || !data.windowId) {
						return this.createErrorResponse(400, 'window_close event에는 data및 windowId가 필수입니다.');
					}
					result = await this.closeWindow(data.windowId as string);
					break;
				case 'window_focus':
					if (!data || !data.windowId) {
						return this.createErrorResponse(400, 'window_focus event에는 data및 windowId가 필수입니다.');
					}
					result = await this.focusWindow(data.windowId as string);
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
		} catch (error) {
			// Application not found 에러 처리
			if (error instanceof Error && error.message.includes('을 찾을 수 없습니다.')) {
				return this.createErrorResponse(404, error.message);
			}

			// 기타 서버 에러
			return this.createErrorResponse(500, error instanceof Error ? error.message : '서버 내부 에러');
		}
	}

	/**
	 * 윈도우 생성
	 */
	private async createWindow(userId: string, data: Record<string, unknown>): Promise<Record<string, unknown>> {
		const { appName, title, x, y, width, height, zIndex } = data as {
			appName: string;
			title: string;
			x: number;
			y: number;
			width: number;
			height: number;
			zIndex: number;
		};

		// Application 조회 (없으면 기본 앱 사용)
		let application: Application | null = null;
		if (appName) {
			application = await this.applicationRepository.findOne({ where: { name: appName } });

			if (!application) throw new Error(`Application '${appName}' 을 찾을 수 없습니다.`);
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
	 * 프로세스 생성
	 */
	private async createProcess(userId: string, data: Record<string, unknown>): Promise<void> {
		const { appName } = data as { appName?: string };

		// appName이 없으면 프로세스 생성하지 않음
		if (!appName) return;

		// Application 조회
		const application = await this.applicationRepository.findOne({ where: { name: appName } });

		if (!application) throw new Error(`Application '${appName}' 을 찾을 수 없습니다.`);

		// Process 생성
		const process = this.processRepository.create({
			owner: { id: userId } as User,
			application: application,
			status: 'running',
			metadata: {
				appName: application.name,
				createdFrom: 'gui_window_create',
			},
		});

		await this.processRepository.save(process);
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

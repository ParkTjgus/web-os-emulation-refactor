import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Window as WindowEntity } from '../../entities/window.entity'; // 별칭 사용
import { User } from '../../entities/user.entity';
import { Application } from '../../entities/application.entity';
import { Process } from '../../entities/process.entity';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';

@Injectable()
export class WindowService {
	constructor(
		@InjectRepository(WindowEntity) // 별칭 사용
		private readonly windowRepository: Repository<WindowEntity>, // 별칭 사용
		@InjectRepository(User)
		private readonly userRepository: Repository<User>,
		@InjectRepository(Application)
		private readonly applicationRepository: Repository<Application>,
		@InjectRepository(Process)
		private readonly processRepository: Repository<Process>,
	) {}

	async getWindowsByUsername(username: string) {
		// 사용자 조회 (windows 관계 포함)
		const user = await this.userRepository.findOne({
			where: { username },
			relations: ['windows', 'windows.application'],
		});

		if (!user) {
			return {
				status: 404,
				message: `User with username '${username}' not found`,
				timeStamp: new Date().toISOString(),
			};
		}

		// 응답 포맷 변환
		return {
			username: user.username,
			status: 200,
			type: 'window_state',
			windows: user.windows
				.sort((a, b) => a.zIndex - b.zIndex)
				.map((w) => ({
					id: w.id,
					type: w.application?.name || 'unknown',
					position: {
						x: w.geometry.x,
						y: w.geometry.y,
					},
					size: {
						width: w.geometry.width,
						height: w.geometry.height,
					},
					zIndex: w.zIndex,
					isMinimized: false,
					isMaximized: false,
					isFocused: w.isFocused,
					...(w.title && { content: w.title }),
				})),
		};
	}

	async createWindows(createWindowsDto: CreateWindowsDto) {
		const { username, windows } = createWindowsDto;

		// 사용자 조회
		const user = await this.userRepository.findOne({
			where: { username },
		});

		if (!user) {
			throw new NotFoundException(`User with username '${username}' not found`);
		}

		const existingWindows = await this.windowRepository.find({
			where: { owner: { id: user.id } },
			select: ['zIndex'],
		});

		const existingZIndexes = existingWindows.map((w) => w.zIndex);

		// z-index 중복 검사
		const duplicateWindow = windows.find((windowData) => existingZIndexes.includes(windowData.zIndex));

		if (duplicateWindow) {
			throw new BadRequestException(`zIndex ${duplicateWindow.zIndex} already exists for user ${username}`);
		}

		// 각 윈도우 저장 (윈도우마다 프로세스 1개 생성)
		const savedWindows = await Promise.all(
			windows.map(async (windowData) => {
				// application 조회 또는 생성
				let application = await this.applicationRepository.findOne({
					where: { name: windowData.type },
				});

				if (!application) {
					application = this.applicationRepository.create({
						name: windowData.type,
						description: `${windowData.type} application`,
						isSystemApp: true,
					});
					await this.applicationRepository.save(application);
				}

				// 윈도우마다 새로운 프로세스 생성
				const process = new Process();
				process.owner = user;
				process.application = application;
				process.status = 'running';
				process.pid = Math.floor(Math.random() * 65535) + 1000;
				process.metadata = {
					applicationName: windowData.type,
					createdBy: 'window-service',
				};
				await this.processRepository.save(process);

				// 윈도우 생성
				const window = new WindowEntity();
				window.owner = user;
				window.application = application;
				window.title = windowData.content || windowData.type;
				window.geometry = {
					x: windowData.position.x,
					y: windowData.position.y,
					width: windowData.size.width,
					height: windowData.size.height,
				};
				window.zIndex = windowData.zIndex;
				window.isFocused = false;

				return await this.windowRepository.save(window);
			}),
		);

		return {
			status: 'ok',
			message: 'Window 저장 성공',
			savedAt: new Date().toISOString(),
			userId: user.id,
			username: user.username,
			openedWindowId:
				savedWindows.length > 0
					? savedWindows.reduce((prev, current) => (current.zIndex > prev.zIndex ? current : prev)).id
					: null,
		};
	}

	async updateWindow(updateWindowDto: UpdateWindowDto) {
		const { username, windowId, position, size, zIndex, isMinimized, isMaximized } = updateWindowDto;

		// 사용자 조회
		const user = await this.userRepository.findOne({
			where: { username },
		});

		if (!user) {
			throw new NotFoundException(`User with username '${username}' not found`);
		}

		// 윈도우 조회
		const window = await this.windowRepository.findOne({
			where: { id: windowId },
			relations: ['owner', 'application'],
		});

		if (!window || window.owner.id !== user.id) {
			throw new NotFoundException(`Window with id ${windowId} not found for user ${username}`);
		}

		// geometry 업데이트
		if (position || size) {
			window.geometry = {
				x: position?.x ?? window.geometry.x,
				y: position?.y ?? window.geometry.y,
				width: size?.width ?? window.geometry.width,
				height: size?.height ?? window.geometry.height,
			};
		}

		// zIndex 업데이트
		if (zIndex !== undefined) {
			window.zIndex = zIndex;
		}

		// 저장
		const updatedWindow = await this.windowRepository.save(window);

		return {
			status: 'ok',
			message: 'Window 업데이트 성공',
			window: {
				id: updatedWindow.id,
				type: updatedWindow.application?.name || 'unknown',
				position: {
					x: updatedWindow.geometry.x,
					y: updatedWindow.geometry.y,
				},
				size: {
					width: updatedWindow.geometry.width,
					height: updatedWindow.geometry.height,
				},
				zIndex: updatedWindow.zIndex,
				isMinimized: isMinimized ?? false,
				isMaximized: isMaximized ?? false,
				isFocused: updatedWindow.isFocused,
				title: updatedWindow.title,
			},
			updatedWindowId: updatedWindow.id,
			username: user.username,
		};
	}

	async deleteWindow(windowId: string, username: string) {
		// 사용자 조회
		const user = await this.userRepository.findOne({
			where: { username },
		});

		if (!user) {
			throw new NotFoundException(`'${username}'는 없는 사용자입니다.`);
		}

		// 윈도우 조회
		const window = await this.windowRepository.findOne({
			where: { id: windowId },
			relations: ['owner', 'application'],
		});

		if (!window || window.owner.id !== user.id) {
			throw new NotFoundException(`'${windowId}'는 ${username} 사용자의 윈도우가 아닙니다.`);
		}

		const applicationId = window.application.id;

		// 윈도우 삭제
		await this.windowRepository.remove(window);

		// 해당 윈도우와 연결된 프로세스를 종료
		const process = await this.processRepository.findOne({
			where: {
				status: 'running',
			},
			relations: ['owner', 'application'],
		});

		if (process && process.owner.id === user.id && process.application.id === applicationId) {
			process.status = 'stopped';
			await this.processRepository.save(process);
		}

		return {
			status: 'ok',
			message: 'Window 제거 성공',
			userId: user.id,
			username: user.username,
			deletedWindowId: windowId,
		};
	}
}

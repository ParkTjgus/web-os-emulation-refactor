import { Controller, Get, Post, Put, Delete, Query, Body } from '@nestjs/common';
import { WindowService } from './window.service';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';
import { SseService } from '@/modules/common/sse/sse.service';

interface ServiceResponse {
	status: number;
	message?: string;
	timeStamp?: string;
	username?: string;
	[key: string]: any;
}

@Controller('windows')
export class WindowController {
	constructor(
		private readonly windowService: WindowService,
		private readonly sseService: SseService,
	) {}

	private handleServiceResult(result: ServiceResponse, sessionId?: string) {
		if (result.status < 400 && result.username) {
			this.sseService.broadcast(result.username, result, sessionId);
		}

		return {
			status: result.status,
			message: result.message ?? '',
			timestamp: result.timeStamp ?? new Date().toISOString(),
		};
	}

	@Get()
	async getWindow(@Query('username') username: string) {
		const result = await this.windowService.getWindowsByUsername(username);
		return this.handleServiceResult(result);
	}

	@Post()
	async createWindows(@Body() createWindowsDto: CreateWindowsDto) {
		const result = await this.windowService.createWindows(createWindowsDto);
		return this.handleServiceResult(result, createWindowsDto.sessionId);
	}

	@Put()
	async updateWindow(@Body() updateWindowDto: UpdateWindowDto) {
		const result = await this.windowService.updateWindow(updateWindowDto);
		return this.handleServiceResult(result);
	}

	@Delete()
	async deleteWindow(
		@Query('windowId') windowId: string,
		@Query('username') username: string,
		@Query('sessionId') sessionId?: string,
	) {
		const result = await this.windowService.deleteWindow(windowId, username);
		return this.handleServiceResult(result, sessionId);
	}
}

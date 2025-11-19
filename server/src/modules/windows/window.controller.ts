import { Controller, Get, Post, Put, Delete, Query, Body } from '@nestjs/common';
import { WindowService } from './window.service';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';
import { SseService } from '@/modules/common/sse/sse.service';

@Controller('windows')
export class WindowController {
	constructor(
		private readonly windowService: WindowService,
		private readonly sseService: SseService,
	) {}

	@Get()
	async getWindow(@Query('username') username: string) {
		const result = await this.windowService.getWindowsByUsername(username);

		if (result.status < 400 && result.username) this.sseService.broadcast(result.username, result);

		return {
			status: result.status,
			message: result.message ?? '',
			timestamp: result.timeStamp ?? new Date().toISOString(),
		};
	}

	@Post()
	async createWindows(@Body() createWindowsDto: CreateWindowsDto) {
		const result = await this.windowService.createWindows(createWindowsDto);

		if (result.status < 400 && result.username) {
			this.sseService.broadcast(result.username, result);
		}

		return {
			status: result.status,
			message: result.message ?? '',
			timestamp: result.timeStamp ?? new Date().toISOString(),
		};
	}

	@Put()
	async updateWindow(@Body() updateWindowDto: UpdateWindowDto) {
		const result = await this.windowService.updateWindow(updateWindowDto);

		if (result.status < 400 && result.username) {
			this.sseService.broadcast(result.username, result);
		}

		return {
			status: result.status,
			message: result.message ?? '',
			timestamp: result.timeStamp ?? new Date().toISOString(),
		};
	}

	@Delete()
	async deleteWindow(@Query('windowId') windowId: string, @Query('username') username: string) {
		const result = await this.windowService.deleteWindow(windowId, username);

		if (result.status < 400 && result.username) {
			this.sseService.broadcast(result.username, result);
		}

		return {
			status: result.status,
			message: result.message ?? '',
			timestamp: result.timeStamp ?? new Date().toISOString(),
		};
	}
}

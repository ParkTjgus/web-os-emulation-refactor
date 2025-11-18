import { Controller, Get, Post, Put, Delete, Query, Body } from '@nestjs/common';
import { WindowService } from './window.service';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';

@Controller('windows')
export class WindowController {
	constructor(private readonly windowService: WindowService) {}

	@Get()
	async getWindow(@Query('username') username: string) {
		return this.windowService.getWindowsByUsername(username);
	}

	@Post()
	async createWindows(@Body() createWindowsDto: CreateWindowsDto) {
		return this.windowService.createWindows(createWindowsDto);
	}

	@Put()
	async updateWindow(@Body() updateWindowDto: UpdateWindowDto) {
		return this.windowService.updateWindow(updateWindowDto);
	}

	@Delete()
	async deleteWindow(@Query('windowId') windowId: string, @Query('username') username: string) {
		return this.windowService.deleteWindow(windowId, username);
	}
}

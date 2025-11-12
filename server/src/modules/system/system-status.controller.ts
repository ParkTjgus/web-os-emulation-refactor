import { Controller, Post, Body } from '@nestjs/common';
import { SystemStatusService } from './system-status.service';

@Controller('system')
export class SystemStatusController {
	constructor(private readonly systemStatusService: SystemStatusService) {}

	@Post('status')
	async status(@Body() _body: { id?: string; username?: string }) {
		// TODO: 다중 사용자별 status 지원
		const fullStatus = await this.systemStatusService.getStatus();

		if (!fullStatus) {
			return {
				status: 500,
				message: 'Error: System Status does not exist in DB',
				timestamp: new Date(),
			};
		}

		// 필요한 정보만 필터링
		const filteredStatus = {
			isBooted: fullStatus.isBooted,
			isFileSystemMounted: fullStatus.isFileSystemMounted,
			isNetworkOnline: fullStatus.isNetworkOnline,
			isUserSessionActive: fullStatus.isUserSessionActive,
			activeProcesses: fullStatus.activeProcesses,
			activeWindows: fullStatus.activeWindows,
			lastEvent: fullStatus.lastEvent,
			version: fullStatus.kernelInfo?.version,
		};

		return filteredStatus;
	}
}

import { Controller, Post, Body } from '@nestjs/common';
import { SystemCommandService } from './system-command.service';

@Controller('system')
export class SystemCommandController {
	constructor(private readonly systemCommandService: SystemCommandService) {}

	@Post('boot')
	async boot(@Body() _body: { id?: string; username?: string }) {
		return this.systemCommandService.bootSystem();
	}

	@Post('shutdown')
	async shutdown(@Body() body: { id?: string; username?: string }) {
		return this.systemCommandService.shutdownSystem(body.username);
	}

	// @Post('restart')
	// async restart(@Body() body: { id?: string; username?: string }) {
	// 	return this.systemCommandService.restartSystem(body.username);
	// }
}

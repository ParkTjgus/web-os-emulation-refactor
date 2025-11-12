import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { SyscallRequestDto } from './dto/syscall-request.dto';
import { ISyscallResponse } from './interfaces/syscall-response.interface';
import { SyscallService } from './syscall.service';

@Controller('syscall')
export class SyscallController {
	constructor(private readonly syscallService: SyscallService) {}

	@Post()
	@HttpCode(HttpStatus.OK)
	async executeSyscall(@Body() syscallData: SyscallRequestDto): Promise<ISyscallResponse> {
		const resultOutput = await this.syscallService.executeSyscall(syscallData);

		// 응답 객체가 ISyscallResponse 인터페이스를 따르도록 구현합니다.
		return {
			output: resultOutput,
		};
	}
}

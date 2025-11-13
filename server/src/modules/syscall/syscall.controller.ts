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
		const processedData = this.preprocessWriteCommand(syscallData);

		// 전처리된 데이터를 서비스로 전달합니다.
		const resultOutput = await this.syscallService.executeSyscall(processedData);

		// 응답 객체를 반환합니다.
		return {
			output: resultOutput,
		};
	}

	private preprocessWriteCommand(syscallData: SyscallRequestDto) {
		let processedData = syscallData;

		// 2. command 필드를 공백 기준으로 분리합니다.
		const commandTokens = syscallData.command.trim().split(/\s+/);
		const baseCommand = commandTokens[0].toLowerCase();

		// 3. 'write' 명령어에 대한 전처리를 수행합니다.
		if (baseCommand === 'write' && commandTokens.length > 1) {
			// 원래 command: "write hello.txt"
			// 원래 data: "hello world"

			// 첫 번째 토큰(write)을 제외한 나머지 토큰(hello.txt)을 명령어 인수로 간주합니다.
			const commandArgs = commandTokens.slice(1).join(' '); // 파일명

			// 새로운 data 필드를 "파일명 내용" 형식으로 만듭니다.
			// 서비스에서 예상하는 형식: { command: "write", data: "hello.txt hello world" }
			const combinedData = `${commandArgs} ${syscallData.data || ''}`.trim();

			// 요청 데이터를 복사하여 변경 가능하도록 준비합니다.
			processedData = {
				...syscallData,
			};

			// 서비스로 전달할 객체를 업데이트합니다.
			processedData.command = baseCommand; // "write"만 남깁니다.
			processedData.data = combinedData; // "hello.txt hello world"
		}

		return processedData;
	}
}

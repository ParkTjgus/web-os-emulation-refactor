import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

/**
 * 요청 본문의 형식을 정의하는 DTO
 * { command: "명령어 문자열", data: "옵션 데이터" }
 */
export class SyscallRequestDto {
	@IsString()
	@IsNotEmpty()
	command: string; // 명령어 문자열 (필수)

	@IsString()
	@IsOptional()
	// data는 옵션일 수 있지만, 명확한 타입은 string으로 강제합니다.
	data: string; // 옵션 데이터
}

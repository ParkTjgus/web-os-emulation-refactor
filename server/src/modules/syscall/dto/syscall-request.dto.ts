import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 요청 본문의 형식을 정의하는 DTO
 * { command: "명령어 문자열", data: "옵션 데이터" }
 */
export class SyscallRequestDto {
  @ApiProperty({
    description: '실행할 명령어 문자열 (예: "ls", "cat", "pwd", "write")',
    example: 'cat',
    required: true,
  })
  @IsString()
  @IsNotEmpty()
  command: string; // 명령어 문자열 (필수)

  @ApiProperty({
    description: '명령어에 필요한 추가 데이터 (예: 파일명, 경로, 내용 등). 명령어에 따라 선택적입니다.',
    example: 'hello.txt',
    required: false,
  })
  @IsString()
  @IsOptional()
  // data는 옵션일 수 있지만, 명확한 타입은 string으로 강제합니다.
  data: string; // 옵션 데이터

  @ApiProperty({
    description: 'SSE 세션 ID (파일 시스템 동기화용)',
    example: 'abc123-def456-ghi789',
    required: false,
  })
  @IsString()
  @IsOptional()
  sessionId?: string; // SSE 세션 ID (선택적)
}

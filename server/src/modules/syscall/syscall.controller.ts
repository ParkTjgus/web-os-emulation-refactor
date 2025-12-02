import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SyscallRequestDto } from './dto/syscall-request.dto';
import { ISyscallResponse } from './interfaces/syscall-response.interface';
import { SyscallService } from './syscall.service';

@ApiTags('syscall')
@Controller('syscall')
export class SyscallController {
  constructor(private readonly syscallService: SyscallService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '시스템 콜 실행',
    description: `시스템 명령어를 실행하고 결과를 반환합니다.

**지원 명령어:**

**파일 시스템 명령어:**
- \`cd <path>\` - 디렉토리 이동
- \`pwd\` - 현재 디렉토리 경로 확인
- \`ls [path]\` - 파일 목록 조회 (경로 생략 시 현재 디렉토리)
- \`cat <file>\` - 파일 내용 읽기
- \`mkdir <dir>\` - 디렉토리 생성
- \`rm <path>\` - 파일/디렉토리 삭제
- \`write <file> <content>\` - 파일 쓰기 (command에 "write 파일명" 포함, data에 내용)
- \`exec <file>\` - .js 또는 .ejs 파일 실행

**내장 명령어:**
- \`echo <text>\` - 텍스트 출력
- \`clear\` - 화면 지우기
- \`help\` - 도움말 표시
- \`date\` - 현재 날짜/시간
- \`uname\` - 시스템 정보
- \`shutdown\` - 시스템 종료

**사용 예시:**
- \`{ "command": "pwd", "data": "" }\` - 현재 디렉토리 확인
- \`{ "command": "ls", "data": "" }\` - 현재 디렉토리 목록 조회
- \`{ "command": "cat", "data": "hello.txt" }\` - 파일 내용 읽기
- \`{ "command": "write hello.txt", "data": "hello world" }\` - 파일 쓰기
- \`{ "command": "mkdir", "data": "newFolder" }\` - 디렉토리 생성
- \`{ "command": "cd", "data": "documents" }\` - 디렉토리 이동`,
  })
  @ApiResponse({
    status: 200,
    description: '명령어 실행 성공',
    schema: {
      type: 'object',
      properties: {
        output: { type: 'string', description: '명령어 실행 결과', example: 'hello world' },
      },
    },
  })
  @ApiResponse({ status: 400, description: '잘못된 요청' })
  @ApiResponse({ status: 500, description: '서버 오류' })
  async executeSyscall(@Body() syscallData: SyscallRequestDto): Promise<ISyscallResponse> {
    const processedData = this.preprocessWriteCommand(syscallData);

    // username 추출 (TODO: 실제 인증 미들웨어에서 추출)
    const username = 'user1';

    // 전처리된 데이터를 서비스로 전달합니다.
    const resultOutput = await this.syscallService.executeSyscall(processedData, username, syscallData.sessionId);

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

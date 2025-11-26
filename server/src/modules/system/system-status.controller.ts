import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SystemStatusService } from './system-status.service';

@ApiTags('system')
@Controller('system')
export class SystemStatusController {
  constructor(private readonly systemStatusService: SystemStatusService) {}

  @Post('status')
  @ApiOperation({
    summary: '시스템 상태 조회',
    description: '현재 시스템의 부팅 상태, 파일시스템 마운트 상태 등을 조회합니다',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: '사용자 ID (선택)', example: 'user123' },
        username: { type: 'string', description: '사용자명 (선택)', example: 'admin' },
      },
    },
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: '시스템 상태 조회 성공',
    schema: {
      type: 'object',
      properties: {
        isBooted: { type: 'boolean', description: '부팅 여부' },
        isFileSystemMounted: { type: 'boolean', description: '파일시스템 마운트 여부' },
        isNetworkOnline: { type: 'boolean', description: '네트워크 온라인 여부' },
        isUserSessionActive: { type: 'boolean', description: '사용자 세션 활성화 여부' },
        activeProcesses: { type: 'number', description: '활성 프로세스 수' },
        activeWindows: { type: 'number', description: '활성 윈도우 수' },
        lastEvent: { type: 'string', description: '마지막 이벤트' },
        version: { type: 'string', description: '커널 버전' },
      },
    },
  })
  @ApiResponse({ status: 500, description: '시스템 상태 조회 실패' })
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

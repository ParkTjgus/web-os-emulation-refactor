import { Body, Controller, Delete, Get, Post, Put, Query } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { WindowService } from './window.service';
import { CreateWindowsDto, UpdateWindowDto } from './dto/window.dto';
import { SseService } from '@/modules/common/sse/sse.service';

interface ServiceResponse {
  status: number;
  message?: string;
  timeStamp?: string;
  username?: string;
  [key: string]: unknown;
}

@ApiTags('Windows')
@Controller('windows')
export class WindowController {
  constructor(
    private readonly windowService: WindowService,
    private readonly sseService: SseService,
  ) {}

  private async handleServiceResult(
    result: ServiceResponse,
    sessionId?: string,
  ): Promise<{
    status: number;
    message: string;
    timestamp: string;
    data: ServiceResponse;
  }> {
    if (result.status < 400 && result.username) {
      await this.sseService.broadcast(result.username, result, sessionId);
    }

    return {
      status: result.status,
      message: result.message ?? '',
      timestamp: result.timeStamp ?? new Date().toISOString(),
      data: result,
    };
  }

  @Get()
  @ApiOperation({
    summary: '사용자의 윈도우 목록 조회',
    description: '특정 사용자의 모든 윈도우 정보를 가져옵니다.',
  })
  @ApiQuery({
    name: 'username',
    required: true,
    description: '사용자 이름',
    example: 'root',
  })
  @ApiQuery({
    name: 'sessionId',
    required: false,
    description: '세션 ID (선택사항)',
    example: 'session-abc123',
  })
  @ApiResponse({
    status: 200,
    description: '윈도우 목록 조회 성공',
    schema: {
      example: {
        status: 200,
        message: 'Windows retrieved successfully',
        timestamp: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: '사용자를 찾을 수 없음',
  })
  async getWindow(@Query('username') username: string, @Query('sessionId') sessionId?: string) {
    const result = await this.windowService.getWindowsByUsername(username);

    return await this.handleServiceResult(result, sessionId);
  }

  @Post()
  @ApiOperation({
    summary: '새 윈도우 생성',
    description: '하나 이상의 윈도우를 생성합니다.',
  })
  @ApiBody({
    type: CreateWindowsDto,
    description: '생성할 윈도우 정보',
    examples: {
      single: {
        summary: '단일 윈도우 생성',
        value: {
          username: 'jay',
          sessionId: 'session-123',
          windows: [
            {
              windowId: 'win-1',
              title: 'Terminal',
              type: 'terminal',
              position: { x: 100, y: 100 },
              size: { width: 800, height: 600 },
            },
          ],
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: '윈도우 생성 성공',
    schema: {
      example: {
        status: 201,
        message: 'Windows created successfully',
        timestamp: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 데이터',
  })
  async createWindows(@Body() createWindowsDto: CreateWindowsDto) {
    const result = await this.windowService.createWindows(createWindowsDto);

    return await this.handleServiceResult(result, createWindowsDto.sessionId);
  }

  @Put()
  @ApiOperation({
    summary: '윈도우 정보 수정',
    description: '기존 윈도우의 정보를 업데이트합니다.',
  })
  @ApiBody({
    type: UpdateWindowDto,
    description: '수정할 윈도우 정보',
    examples: {
      position: {
        summary: '위치 업데이트',
        value: {
          sessionId: 'session-123',
          windowId: 'win-1',
          username: 'jay',
          position: { x: 200, y: 150 },
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: '윈도우 수정 성공',
  })
  @ApiResponse({
    status: 404,
    description: '윈도우를 찾을 수 없음',
  })
  async updateWindow(@Body() updateWindowDto: UpdateWindowDto) {
    const result = await this.windowService.updateWindow(updateWindowDto);

    return await this.handleServiceResult(result, updateWindowDto.sessionId);
  }

  @Delete()
  @ApiOperation({
    summary: '윈도우 삭제',
    description: '특정 윈도우를 삭제합니다.',
  })
  @ApiQuery({
    name: 'windowId',
    required: true,
    description: '삭제할 윈도우 ID',
    example: 'win-1',
  })
  @ApiQuery({
    name: 'username',
    required: true,
    description: '사용자 이름',
    example: 'jay',
  })
  @ApiQuery({
    name: 'sessionId',
    required: false,
    description: '세션 ID (선택사항)',
    example: 'session-123',
  })
  @ApiResponse({
    status: 200,
    description: '윈도우 삭제 성공',
  })
  @ApiResponse({
    status: 404,
    description: '윈도우를 찾을 수 없음',
  })
  async deleteWindow(
    @Query('windowId') windowId: string,
    @Query('username') username: string,
    @Query('sessionId') sessionId?: string,
  ) {
    const result = await this.windowService.deleteWindow(windowId, username);

    return await this.handleServiceResult(result, sessionId);
  }
}

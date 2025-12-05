import { Body, Controller, Get, Post, Query, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger'; // 스웨거 추가
import { SseConnectedDto } from './gui/dto/gui-apiProperty.dto';
import { SystemGuiService } from './gui/system-gui.service';
import { GuiEventDto } from './gui/dto/gui-event.dto';
import { GuiResponseDto } from './gui/dto/gui-response.dto';
import type { Response } from 'express';
import { SseService } from '@/modules/common/sse/sse.service';

@ApiTags('system/gui')
@Controller('system/gui')
export class SystemGuiController {
  constructor(
    private readonly guiService: SystemGuiService,
    private readonly sseService: SseService,
  ) {}

  /**
   * SSE 스트림 연결
   * GET /system/gui/stream?userName=rootId
   */
  @Get('stream')
  @ApiOperation({
    summary: 'SSE 스트림 연결',
    description: '실시간 이벤트 브로드캐스트를 수신하기 위한 SSE 연결',
  })
  @ApiQuery({ name: 'userName', required: true, example: 'root' })
  @ApiResponse({
    status: 200,
    description: 'SSE 연결 성공',
    type: SseConnectedDto,
  })
  handleStream(@Query('userName') userName: string, @Res() res: Response): void {
    this.sseService.addSubscriber(userName, res);
  }

  /**
   * GUI 이벤트 처리
   * POST /system/gui/event
   */
  @Post('event')
  @ApiOperation({
    summary: 'GUI 이벤트 전송',
    description: `마우스, 키보드 등 GUI 이벤트를 서버로 전송하고 모든 구독자에게 브로드캐스트

**SSE로 브로드캐스트되는 데이터 구조**
\`\`\`json
{
  "status": 201,
  "eventType": "MOUSE_DOWN",
  "data": {
		username: IsString,
		windowId: IsString,
		... // 데이터 그대로
  }
}
\`\`\`

**지원 이벤트 타입:**
- \`MOUSE_DOWN\`: 마우스 버튼 누름 \`(data: x, y, button)\` // 0: left, 1: middle, 2: right
- \`MOUSE_UP\`: 마우스 버튼 뗌 \`(data: x, y, button)\`     // 0: left, 1: middle, 2: right
- \`MOUSE_MOVE\`: 마우스 이동 \`(data: x, y)\`
- \`DRAG_START\`: 드래그 시작 \`(data: x, y, deltaX, deltaY)\`
- \`DRAG\`: 드래그 중 \`(data: x, y, deltaX, deltaY)\`
- \`DRAG_END\`: 드래그 종료 \`(data: x, y, deltaX, deltaY)\`
- \`KEY_DOWN\`: 키 누름 \`(data: key)\`
- \`KEY_UP\`: 키 뗌 \`(data: key)\`

**참고:**
- 자신이 보낸 이벤트는 자신의 sessonId 전달 시, 자신에게 브로드캐스트되지 않습니다
- SSE 연결은 \`GET /system/gui/stream\`을 통해 먼저 수립되어야 합니다
	`,
  })
  @ApiBody({
    type: GuiEventDto,
    examples: {
      mouseDown: {
        summary: 'Mouse Down 이벤트',
        value: {
          userName: 'root',
          eventType: 'MOUSE_DOWN',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 100, y: 200, button: 0 },
        },
      },
      mouseUp: {
        summary: 'Mouse Up 이벤트',
        value: {
          userName: 'root',
          eventType: 'MOUSE_UP',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 100, y: 200, button: 0 },
        },
      },
      mouseMove: {
        summary: 'Mouse Move 이벤트',
        value: {
          userName: 'root',
          eventType: 'MOUSE_MOVE',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 150, y: 250 },
        },
      },
      dragStart: {
        summary: 'Drag Start 이벤트 - 드래그 시작',
        value: {
          userName: 'root',
          eventType: 'DRAG_START',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 100, y: 200, deltaX: 0, deltaY: 0 },
        },
      },
      drag: {
        summary: 'Drag 이벤트 - 드래그 중',
        value: {
          userName: 'root',
          eventType: 'DRAG',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 150, y: 250, deltaX: 50, deltaY: 30 },
        },
      },
      dragEnd: {
        summary: 'Drag End 이벤트 - 드래그 끝',
        value: {
          userName: 'root',
          eventType: 'DRAG_END',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { x: 200, y: 300, deltaX: 100, deltaY: 80 },
        },
      },
      keyDown: {
        summary: 'Key Down 이벤트',
        value: {
          userName: 'root',
          eventType: 'KEY_DOWN',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { key: 'Enter' },
        },
      },
      keyUp: {
        summary: 'Key Up 이벤트',
        value: {
          userName: 'root',
          eventType: 'KEY_UP',
          windowId: 'win-123',
          sessionId: 'session0-x00x-000x-0xx0-x000x0000x0x',
          data: { key: 'Enter' },
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: '이벤트 처리 성공',
    type: GuiResponseDto,
    examples: {
      success: {
        summary: '성공 응답',
        value: {
          status: 201,
          message: 'success',
          timestamp: '2025-11-19T15:30:45.123Z',
        },
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: '잘못된 요청 (eventType 불일치, 필수 data 누락)',
  })
  async handleGuiEvent(@Body() dto: GuiEventDto): Promise<GuiResponseDto> {
    const result = this.guiService.handleGuiEvent(dto);

    // 성공(2xx)일 때만 브로드캐스트
    if (result.status >= 200 && result.status < 300) {
      await this.sseService.broadcast(
        dto.userName,
        {
          status: result.status,
          eventType: dto.eventType,
          data: result.data,
        },
        dto.sessionId, // ← 자신의 세션 ID 전달
      );
    }

    return {
      status: result.status,
      message: result.message,
      timestamp: result.timestamp,
    };
  }

  /**
   * 이벤트 로그 조회
   * GET /system/gui/logs?userName=rootId&eventType=window_update&limit=100
   */
  @Get('logs')
  @ApiOperation({
    summary: '이벤트 로그 조회',
    description: '저장된 GUI 이벤트 로그 조회 - 협의 필요(이벤트, 시스템 or 구현 X)',
  })
  @ApiQuery({ name: 'userName', required: true, example: 'rootId' })
  @ApiQuery({ name: 'eventType', required: false, example: 'mouseDown' })
  @ApiQuery({ name: 'limit', required: false, example: 100 })
  @ApiResponse({ status: 200, description: '로그 조회 성공' })
  getEventLogs(
    @Query('userName') userName: string,
    @Query('eventType') eventType?: string,
    @Query('limit') limit: number = 100,
  ): Record<string, unknown> {
    return this.guiService.getEventLogs(userName, eventType, limit);
  }
}

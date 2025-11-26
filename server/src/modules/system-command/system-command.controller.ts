import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SystemCommandService } from './system-command.service';

@ApiTags('system')
@Controller('system')
export class SystemCommandController {
  constructor(private readonly systemCommandService: SystemCommandService) {}

  @Post('boot')
  @ApiOperation({ summary: '시스템 부팅', description: '시스템을 부팅합니다' })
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
  @ApiResponse({ status: 200, description: '시스템 부팅 성공' })
  async boot(@Body() _body: { id?: string; username?: string }) {
    return this.systemCommandService.bootSystem();
  }

  @Post('shutdown')
  @ApiOperation({ summary: '시스템 종료', description: '시스템을 종료합니다' })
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
  @ApiResponse({ status: 200, description: '시스템 종료 성공' })
  async shutdown(@Body() body: { id?: string; username?: string }) {
    return this.systemCommandService.shutdownSystem(body.username);
  }

  @Post('restart')
  @ApiOperation({ summary: '시스템 재시작', description: '시스템을 재시작합니다' })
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
  @ApiResponse({ status: 200, description: '시스템 재시작 성공' })
  async restart(@Body() body: { id?: string; username?: string }) {
    return this.systemCommandService.restartSystem(body.username);
  }
}

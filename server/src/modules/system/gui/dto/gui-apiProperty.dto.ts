import { ApiProperty } from '@nestjs/swagger';

export class SseConnectedDto {
  @ApiProperty({ example: 'connected', description: '이벤트 타입' })
  type: string;

  @ApiProperty({ example: 'SSE connection established', description: '연결 메시지' })
  message: string;
}

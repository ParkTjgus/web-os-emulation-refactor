import { ApiProperty } from '@nestjs/swagger';

export class GuiResponseDto {
  @ApiProperty({ example: 200 })
  status: number;

  @ApiProperty({ example: 'success' })
  message: string;

  @ApiProperty({ example: '2025-11-19T15:30:45.123Z', description: 'ISO 8601 형식의 타임스탬프' })
  timestamp: string;

  @ApiProperty({ required: false })
  data?: Record<string, unknown>;
}

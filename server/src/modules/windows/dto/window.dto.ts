import { IsArray, IsBoolean, IsIn, IsNumber, IsOptional, IsString, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class PositionDto {
  @ApiProperty({
    description: 'X 좌표',
    example: 100,
    type: Number,
  })
  @IsNumber()
  x: number;

  @ApiProperty({
    description: 'Y 좌표',
    example: 100,
    type: Number,
  })
  @IsNumber()
  y: number;
}

class SizeDto {
  @ApiProperty({
    description: '너비',
    example: 800,
    minimum: 0,
  })
  @IsNumber()
  width: number;

  @ApiProperty({
    description: '높이',
    example: 600,
    minimum: 0,
  })
  @IsNumber()
  height: number;
}

class WindowDto {
  @ApiProperty({
    description: '윈도우 타입',
    enum: ['terminal', 'notepad', 'settings'],
    example: 'terminal',
  })
  @IsString()
  @IsIn(['terminal', 'notepad', 'settings'])
  type: 'terminal' | 'notepad' | 'settings';

  @ApiProperty({
    description: '윈도우 위치',
    type: PositionDto,
    example: { x: 100, y: 100 },
  })
  @ValidateNested()
  @Type(() => PositionDto)
  position: PositionDto;

  @ApiProperty({
    description: '윈도우 크기',
    type: SizeDto,
    example: { width: 800, height: 600 },
  })
  @ValidateNested()
  @Type(() => SizeDto)
  size: SizeDto;

  @ApiProperty({
    description: 'Z-Index (레이어 순서)',
    example: 1,
    minimum: 0,
  })
  @IsNumber()
  zIndex: number;

  @ApiProperty({
    description: '최소화 상태',
    example: false,
  })
  @IsBoolean()
  isMinimized: boolean;

  @ApiProperty({
    description: '최대화 상태',
    example: false,
  })
  @IsBoolean()
  isMaximized: boolean;

  @ApiPropertyOptional({
    description: '윈도우 내용 (notepad 등에서 사용)',
    example: 'Hello World',
  })
  @IsOptional()
  @IsString()
  content?: string;
}

export class CreateWindowsDto {
  @ApiProperty({
    description: '사용자 이름',
    example: 'jay',
  })
  @IsString()
  username: string;

  @ApiPropertyOptional({
    description: '세션 ID',
    example: 'session-abc123',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({
    description: '생성할 윈도우 목록',
    type: [WindowDto],
    example: [
      {
        type: 'terminal',
        position: { x: 100, y: 100 },
        size: { width: 800, height: 600 },
        zIndex: 1,
        isMinimized: false,
        isMaximized: false,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WindowDto)
  windows: WindowDto[];
}

export class UpdateWindowDto {
  @ApiProperty({
    description: '사용자 이름',
    example: 'jay',
  })
  @IsString()
  username: string;

  @ApiProperty({
    description: '윈도우 ID (UUID)',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID()
  windowId: string;

  @ApiPropertyOptional({
    description: '세션 ID',
    example: 'session-abc123',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({
    description: '업데이트할 위치',
    type: PositionDto,
    example: { x: 200, y: 150 },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PositionDto)
  position?: PositionDto;

  @ApiPropertyOptional({
    description: '업데이트할 크기',
    type: SizeDto,
    example: { width: 900, height: 700 },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SizeDto)
  size?: SizeDto;

  @ApiPropertyOptional({
    description: '업데이트할 Z-Index',
    example: 2,
    minimum: 0,
  })
  @IsOptional()
  @IsNumber()
  zIndex?: number;

  @ApiPropertyOptional({
    description: '최소화 상태 업데이트',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isMinimized?: boolean;

  @ApiPropertyOptional({
    description: '최대화 상태 업데이트',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  isMaximized?: boolean;
}

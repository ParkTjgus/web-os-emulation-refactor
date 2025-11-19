import { IsString, IsArray, IsIn, IsUUID, IsNumber, IsBoolean, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class PositionDto {
	@IsNumber()
	x: number;

	@IsNumber()
	y: number;
}

class SizeDto {
	@IsNumber()
	width: number;

	@IsNumber()
	height: number;
}

class WindowDto {
	@IsString()
	@IsIn(['terminal', 'notepad', 'settings'])
	type: 'terminal' | 'notepad' | 'settings';

	@ValidateNested()
	@Type(() => PositionDto)
	position: PositionDto;

	@ValidateNested()
	@Type(() => SizeDto)
	size: SizeDto;

	@IsNumber()
	zIndex: number;

	@IsBoolean()
	isMinimized: boolean;

	@IsBoolean()
	isMaximized: boolean;

	@IsOptional()
	@IsString()
	content?: string;
}

export class CreateWindowsDto {
	@IsString()
	username: string;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => WindowDto)
	windows: WindowDto[];
}

export class UpdateWindowDto {
	@IsString()
	username: string;

	@IsUUID()
	windowId: string;

	@IsOptional()
	@ValidateNested()
	@Type(() => PositionDto)
	position?: PositionDto;

	@IsOptional()
	@ValidateNested()
	@Type(() => SizeDto)
	size?: SizeDto;

	@IsOptional()
	@IsNumber()
	zIndex?: number;

	@IsOptional()
	@IsBoolean()
	isMinimized?: boolean;

	@IsOptional()
	@IsBoolean()
	isMaximized?: boolean;
}

type ServiceResponse = {
	status: number;
	message?: string;
	timeStamp?: string;
	username?: string;
	[key: string]: any; // 추가 속성들 허용
};

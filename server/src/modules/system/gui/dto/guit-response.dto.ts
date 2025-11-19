export class GuiResponseDto {
	status: number;
	message: string;
	timestamp: number;
	data?: Record<string, unknown>;
}

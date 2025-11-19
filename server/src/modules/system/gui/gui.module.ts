import { Module } from '@nestjs/common';
import { GuiController } from './gui.controller';
import { GuiService } from './gui.service';

@Module({
	imports: [],
	controllers: [GuiController],
	providers: [GuiService],
})
export class GuiModule {}

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemStatus } from '@entities/system-status.entity';
import { SystemStatusService } from './system-status.service';
import { SystemStatusController } from './system-status.controller';

import { Window } from '../../entities/window.entity';
import { User } from '../../entities/user.entity';
import { GuiController } from './gui/gui.controller';
import { GuiService } from './gui/gui.service';

@Module({
	imports: [TypeOrmModule.forFeature([SystemStatus, Window, User])],
	controllers: [SystemStatusController, GuiController],
	providers: [SystemStatusService, GuiService],
	exports: [SystemStatusService, GuiService],
})
export class SystemModule {}

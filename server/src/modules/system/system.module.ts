import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemStatus } from '@entities/system-status.entity';
import { SystemStatusService } from './system-status.service';
import { SystemStatusController } from './system-status.controller';
import { SystemGuiController } from './system-gui.controller';
import { SystemGuiService } from './gui/system-gui.service';

import { Window } from '../../entities/window.entity';
import { User } from '../../entities/user.entity';
import { GuiController } from './gui/gui.controller';
import { GuiService } from './gui/gui.service';

@Module({
	imports: [TypeOrmModule.forFeature([SystemStatus])],
	controllers: [SystemStatusController, SystemGuiController],
	providers: [SystemStatusService, SystemGuiService],
	exports: [SystemStatusService],
})
export class SystemModule {}

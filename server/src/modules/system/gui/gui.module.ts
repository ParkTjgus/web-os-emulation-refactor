import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GuiController } from './gui.controller';
import { GuiService } from './gui.service';
import { Window } from '@entities/window.entity';
import { User } from '@entities/user.entity';
import { Application } from '@entities/application.entity';
import { Process } from '@entities/process.entity';
import { SseService } from '@/modules/common/sse/sse.service';

@Module({
	imports: [TypeOrmModule.forFeature([Window, User, Application, Process])],
	controllers: [GuiController],
	providers: [GuiService, SseService],
})
export class GuiModule {}

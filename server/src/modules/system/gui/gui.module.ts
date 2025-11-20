import { Module } from '@nestjs/common';
import { GuiController } from './gui.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GuiService } from './gui.service';
import { Window } from '@entities/window.entity';
import { User } from '@entities/user.entity';

@Module({
	imports: [TypeOrmModule.forFeature([Window, User])], // ← 반드시 필요! (SseModule이 @Global()이면 생략 가능)
	controllers: [GuiController],
	providers: [GuiService],
})
export class GuiModule {}

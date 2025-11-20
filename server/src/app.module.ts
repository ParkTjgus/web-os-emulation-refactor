import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '@modules/database/database.module';
import { SystemModule } from '@/modules/system/system.module';
import { LoggingModule } from '@/modules/common/logging';
import { SystemCommandModule } from '@/modules/system-command/system-command.module';
import { SyscallModule } from '@/modules/syscall/syscall.module';
import { SseModule } from './modules/common/sse/sse.module';
import { WindowModule } from './modules/windows/window.module';
import { GuiModule } from './modules/system/gui/gui.module';
@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
		}),
		LoggingModule,
		DatabaseModule,
		SseModule,
		SystemModule,
		SystemCommandModule,
		SyscallModule,
		WindowModule,
		GuiModule,
	],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}

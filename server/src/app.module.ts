import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from '@modules/database/database.module';
import { SystemModule } from '@/modules/system/system.module';
import { LoggingModule } from '@/modules/common/logging';

@Module({
	imports: [LoggingModule, DatabaseModule, SystemModule],
	controllers: [AppController],
	providers: [AppService],
})
export class AppModule {}

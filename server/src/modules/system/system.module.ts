import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemStatus } from '@entities/system-status.entity';
import { SystemStatusService } from './system-status.service';
import { SystemStatusController } from './system-status.controller';

@Module({
	imports: [TypeOrmModule.forFeature([SystemStatus])],
	controllers: [SystemStatusController],
	providers: [SystemStatusService],
	exports: [SystemStatusService],
})
export class SystemModule {}

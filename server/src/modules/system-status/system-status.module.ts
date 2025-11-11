import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SystemStatus } from '@entities/system-status.entity';
import { SystemStatusService } from './system-status.service';

@Module({
	imports: [TypeOrmModule.forFeature([SystemStatus])],
	providers: [SystemStatusService],
	exports: [SystemStatusService],
})
export class SystemStatusModule {}

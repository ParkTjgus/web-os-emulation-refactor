import { Module } from '@nestjs/common';
import { SystemCommandController } from './system-command.controller';
import { SystemCommandService } from './system-command.service';
import { TypeOrmModule } from '@nestjs/typeorm';

import { SystemStatus } from '@/entities/system-status.entity';
import { Process } from '@entities/process.entity';
import { User } from '@entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemStatus, // SystemStatusRepository
      Process, // ProcessRepository
      User, // UserRepository
    ]),
  ],
  controllers: [SystemCommandController],
  providers: [SystemCommandService],
  exports: [SystemCommandService],
})
export class SystemCommandModule {}

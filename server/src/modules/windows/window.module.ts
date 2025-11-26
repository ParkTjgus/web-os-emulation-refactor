import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WindowController } from './window.controller';
import { WindowService } from './window.service';
import { Window } from '../../entities/window.entity';
import { User } from '../../entities/user.entity';
import { Process } from '@/entities/process.entity';
import { Application } from '@/entities/application.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Window, User, Application, Process])],
  controllers: [WindowController],
  providers: [WindowService],
  exports: [WindowService],
})
export class WindowModule {}

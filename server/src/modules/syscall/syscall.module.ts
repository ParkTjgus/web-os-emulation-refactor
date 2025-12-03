import { Module } from '@nestjs/common';
import { SyscallController } from './syscall.controller';
import { SyscallService } from './syscall.service';
import { FileSystemHandler } from './handler/file-system.handler';
import { BuiltinCommandHandler } from './handler/builtin-command.handler';
import { SystemCommandModule } from '../system-command/system-command.module';
import { FileSystemModule } from '../fileSystem/file-system.module';
import { SseModule } from '../common/sse/sse.module';

@Module({
  imports: [SystemCommandModule, FileSystemModule, SseModule],
  controllers: [SyscallController],
  providers: [SyscallService, FileSystemHandler, BuiltinCommandHandler],
})
export class SyscallModule {}

import { Module } from '@nestjs/common';
import { SyscallController } from './syscall.controller';
import { SyscallService } from './syscall.service';
import { FileSystemHandler } from './handler/file-system.handler';
import { BuiltinCommandHandler } from './handler/builtin-command.handler';

@Module({
	controllers: [SyscallController],
	providers: [SyscallService, FileSystemHandler, BuiltinCommandHandler],
})
export class SyscallModule {}

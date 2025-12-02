import { Module } from '@nestjs/common';
import { FileLockService } from './services/file-lock.service';
import { LockBasedResolver } from './resolvers/lock-based-resolver';

@Module({
  providers: [FileLockService, LockBasedResolver],
  exports: [FileLockService, LockBasedResolver],
})
export class FileSystemModule {}

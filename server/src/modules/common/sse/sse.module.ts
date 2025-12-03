import { Global, Module } from '@nestjs/common';
import { SseService } from './sse.service';
import { FileSystemModule } from '../../fileSystem/file-system.module';
import { FileLockService } from '../../fileSystem/services/file-lock.service';

@Global()
@Module({
  imports: [FileSystemModule],
  providers: [
    SseService,
    {
      provide: 'FileLockService',
      useExisting: FileLockService,
    },
  ],
  exports: [SseService],
})
export class SseModule {}

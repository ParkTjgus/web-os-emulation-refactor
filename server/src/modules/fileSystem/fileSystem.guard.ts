import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemStatus } from '@/entities/system-status.entity';
import { Request } from 'express';

@Injectable()
export class FileSystemAccessGuard implements CanActivate {
  constructor(
    @InjectRepository(SystemStatus)
    private readonly systemRepo: Repository<SystemStatus>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const _request: Request = context.switchToHttp().getRequest();

    // TODO: 사용자별 System-Status를 참조할 예정
    // const userId = request.user.id; // <-- request 사용!
    // const userSystem = await this.systemRepo.findOne({ where: { userId: userId } });

    const system = await this.systemRepo.findOne({ where: {} });

    if (!system?.isFileSystemMounted) {
      throw new HttpException('File system is not mounted. Access denied.', HttpStatus.FORBIDDEN);
    }

    return true;
  }
}

// TODO: 파일 관련 Controller (예: FileController) 위에
// @UseGuards(FileSystemAccessGuard)를 붙여서 사용
